// Runs once a day (GitHub Actions). Asks Claude, with web search, what is trending
// on TikTok in the US today, and writes 5 capsules to docs/trending.json.
// Every installed copy of the app reads that one file.
// Needs: Node 20+, and one of:
//   ANTHROPIC_API_KEY                      (key from the Claude Console), or
//   FOUNDRY_API_KEY + FOUNDRY_RESOURCE     (Claude in Microsoft Foundry on Azure)

import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../docs/trending.json', import.meta.url);
const FOUNDRY = !!process.env.FOUNDRY_API_KEY;
const API_URL = FOUNDRY
  ? `https://${process.env.FOUNDRY_RESOURCE}.services.ai.azure.com/anthropic/v1/messages`
  : 'https://api.anthropic.com/v1/messages';
const API_KEY = FOUNDRY ? process.env.FOUNDRY_API_KEY : process.env.ANTHROPIC_API_KEY;
// On Foundry the model is your deployment's name. Azure-hosted deployments support the basic web search version.
const MODEL = process.env.TRENDS_MODEL || 'claude-sonnet-5-5';
const SEARCH_TOOL = FOUNDRY ? 'web_search_20250305' : 'web_search_20260318';
const CATS = ['Nature', 'Crafts', 'Science', 'World', 'History', 'Sports', 'Art', 'Odd jobs', 'Food', 'Gaming', 'Beauty'];
const FIELDS = ['en', 'zh', 'kwEn', 'kwZh', 'hookEn', 'hookZh'];

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }); // YYYY-MM-DD

const PROMPT = `Today is ${today}. You pick "trending today" capsules for Curiosity Capsule, an app that shows people one topic a day from outside their usual TikTok feed.

Use web search to find what is genuinely trending on TikTok in the United States in the last 48 hours: viral trends, sounds, challenges, memes, hashtags, creators' formats. Good sources are TikTok's own public trend pages (for example TikTok Creative Center trending hashtags) and recent news or culture coverage of TikTok trends. Check that each pick is actually recent.

Pick the 5 best, covering different kinds of things (not 5 dances). A good pick is fun or interesting to explore by searching it on TikTok, and makes sense to someone who has never seen it.
Skip: tragedies, violence, crime, disasters, anything sexual, drugs, dangerous challenges, elections and partisan politics, and trends centered on a private (non-public) person.

Return ONLY a JSON code block, nothing after it, in exactly this shape:
\`\`\`json
{"topics":[{"cat":"one of ${CATS.join(' | ')}","en":"short English name, max 5 words","zh":"同一个话题的简短中文名","kwEn":"what to type in TikTok search","kwZh":"中文搜索词","hookEn":"one short sentence on why it is worth a look","hookZh":"一句中文介绍","source":"URL that shows it is trending"}]}
\`\`\``;

async function callClaude() {
  const messages = [{ role: 'user', content: PROMPT }];
  for (let turn = 0; turn < 5; turn++) {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4000,
        tools: [{ type: SEARCH_TOOL, name: 'web_search', max_uses: 8 }],
        messages,
      }),
    });
    if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
    const data = await res.json();
    // Long searches can pause; send the partial turn back to let Claude continue.
    if (data.stop_reason === 'pause_turn') {
      messages.push({ role: 'assistant', content: data.content });
      continue;
    }
    return data.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  }
  throw new Error('Claude did not finish');
}

export function parseTopics(text) {
  const blocks = [...text.matchAll(/```json\s*([\s\S]*?)```/g)];
  const raw = blocks.length ? blocks[blocks.length - 1][1] : text;
  const data = JSON.parse(raw);
  return (data.topics || [])
    .filter((t) => t && CATS.includes(t.cat) &&
      FIELDS.every((f) => typeof t[f] === 'string' && t[f].trim() && t[f].length < 200))
    .slice(0, 5)
    .map((t) => ({ cat: t.cat, ...Object.fromEntries(FIELDS.map((f) => [f, t[f].trim()])), source: String(t.source || '') }));
}

async function main() {
  if (!API_KEY) throw new Error('Set ANTHROPIC_API_KEY, or FOUNDRY_API_KEY and FOUNDRY_RESOURCE');
  if (FOUNDRY && !process.env.FOUNDRY_RESOURCE) throw new Error('Set FOUNDRY_RESOURCE (your Azure resource name)');
  const topics = parseTopics(await callClaude());
  if (!topics.length) {
    // Keep yesterday's file rather than publishing an empty one; the app ignores stale files anyway.
    console.log('No valid topics today; leaving trending.json unchanged.');
    return;
  }
  const out = { date: today, generatedAt: new Date().toISOString(), topics };
  await writeFile(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log(`Wrote ${topics.length} topics for ${today}:`, topics.map((t) => t.en).join(', '));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
