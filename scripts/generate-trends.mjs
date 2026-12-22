import { readFileSync } from 'node:fs';
// Runs twice a day (GitHub Actions). Asks Claude, with web search, what is trending
// on TikTok in the US today, and writes 15 trending topics to docs/trending.json.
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
export const API_KEY = FOUNDRY ? process.env.FOUNDRY_API_KEY : process.env.ANTHROPIC_API_KEY;
// On Foundry the model is your deployment's name. Azure-hosted deployments support the basic web search version.
const MODEL = process.env.TRENDS_MODEL || 'claude-sonnet-5-5';
const SEARCH_TOOL = FOUNDRY ? 'web_search_20250305' : 'web_search_20260318';
const CATS = JSON.parse(readFileSync(new URL('./categories.json', import.meta.url), 'utf8'));
const FIELDS = ['en', 'zh', 'kwEn', 'kwZh', 'hookEn', 'hookZh'];
export const VIDEO = /^https:\/\/www\.tiktok\.com\/@[A-Za-z0-9._]{1,40}\/video\/\d{8,25}$/;
export const cleanVideo = (v) => String(v || '').trim().split(/[?#]/)[0];

// Opens the video's TikTok page and reads TikTok's own data for it.
// Returns null if the page couldn't be read, else { live, likes, author, desc }.
export async function fetchVideo(url) {
  try {
    const res = await fetch(url, {
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
        'accept-language': 'en-US,en;q=0.9',
      },
    });
    const html = await res.text();
    const m = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return null;
    const d = JSON.parse(m[1]).__DEFAULT_SCOPE__?.['webapp.video-detail'];
    if (!d) return null;
    const item = d.itemInfo?.itemStruct;
    const live = d.statusCode === 0 && !!item && !item.privateItem && !item.secret && !item.forFriend &&
      String(item.id) === (url.match(/\/video\/(\d+)/) || [])[1];
    return {
      live,
      likes: Number(item?.stats?.diggCount ?? item?.statsV2?.diggCount ?? 0),
      author: item?.author?.uniqueId || '',
      desc: String(item?.desc || '').slice(0, 160),
    };
  } catch (e) {
    return null;
  }
}

export async function checkVideo(url) {
  const v = await fetchVideo(url);
  return v ? v.live : null;
}

// Keeps only links that TikTok confirms are live. Links that couldn't be checked are dropped too,
// so nothing unverified reaches the app.
export async function keepLiveVideos(urls, stats) {
  const out = [];
  for (const u of urls) {
    const ok = await checkVideo(u);
    stats[ok === true ? 'live' : ok === false ? 'dead' : 'unchecked']++;
    if (ok === true) out.push(u);
    await new Promise((r) => setTimeout(r, 400));
  }
  return out;
}

// Spanish search must not be the English one, or Spanish users see the same English videos.
// Fallback: the English term plus "en español", which TikTok matches to Spanish-language videos.
function spanishSearch(t) {
  const en = String(t.kwEn || '').trim(), es = String(t.kwEs || '').trim();
  return (es && es.toLowerCase() !== en.toLowerCase() ? es : `${en} en español`).slice(0, 80);
}

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }); // YYYY-MM-DD

const PROMPT = `Today is ${today}. You pick "trending today" capsules for Curiosity Capsule, an app that shows people one topic a day from outside their usual TikTok feed.

Use web search to find what is genuinely trending on TikTok in the United States in the last 48 hours: viral trends, sounds, challenges, memes, hashtags, creators' formats. Good sources are TikTok's own public trend pages (for example TikTok Creative Center trending hashtags) and recent news or culture coverage of TikTok trends. Check that each pick is actually recent.

Search words matter most: the app opens TikTok search with kwEn, so it must be the real tag or phrase creators use (for example "snowfuntrend", not "AI snow trampoline crash"). If your sources don't show the real tag or phrase, skip that trend. Describe only what the sources say the videos show; don't add details.

Pick the 15 best, covering different kinds of things (not 15 dances). A good pick is fun or interesting to explore by searching it on TikTok, and makes sense to someone who has never seen it.
Skip: tragedies, violence, crime, disasters, anything sexual, drugs, dangerous challenges, elections and partisan politics, and trends centered on a private (non-public) person.

Return ONLY a JSON code block, nothing after it, in exactly this shape:
\`\`\`json
{"topics":[{"cat":"one of ${CATS.join(' | ')}","en":"short English name, max 5 words","zh":"同一个话题的简短中文名","kwEn":"the exact hashtag (without #), sound name or phrase people actually use for it on TikTok, as written in your sources; never your own description","kwZh":"中文搜索词","hookEn":"one short sentence on what the videos actually show, using only what your sources say","hookZh":"一句中文介绍","es":"mismo tema en español, nombre corto","hookEs":"una frase corta en español","kwEs":"Spanish TikTok search for the same trend: keep the tag, song or name as it is and add one or two Spanish words, for example \"boom clap sonido\" or \"eyetrend reto\"","source":"URL that shows it is trending"}]}
\`\`\``;

// Prints what each call used and roughly cost, at Claude Sonnet 5.5 list prices
// ($2 / million input tokens, $10 / million output tokens, $10 / 1,000 web searches).
export const usageTotal = { input: 0, output: 0, cacheRead: 0, searches: 0 };
function logUsage(u = {}) {
  usageTotal.input += (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  usageTotal.cacheRead += u.cache_read_input_tokens || 0;
  usageTotal.output += u.output_tokens || 0;
  usageTotal.searches += u.server_tool_use?.web_search_requests || 0;
  const cost = usageTotal.input * 2e-6 + usageTotal.cacheRead * 1e-7 + usageTotal.output * 1e-5 + usageTotal.searches * 0.01;
  console.log(`Usage so far: ${usageTotal.input} input + ${usageTotal.cacheRead} cached tokens, ${usageTotal.output} output tokens, ${usageTotal.searches} searches, about $${cost.toFixed(3)}`);
}

export async function callClaude(prompt = PROMPT, maxUses = 20) {
  const messages = [{ role: 'user', content: prompt }];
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
        max_tokens: 32000,
        ...(maxUses > 0 ? { tools: [{ type: SEARCH_TOOL, name: 'web_search', max_uses: maxUses }] } : {}),
        messages,
      }),
    });
    if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
    const data = await res.json();
    logUsage(data.usage);
    // Long searches can pause; send the partial turn back to let Claude continue.
    if (data.stop_reason === 'pause_turn') {
      messages.push({ role: 'assistant', content: data.content });
      continue;
    }
    return data.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  }
  throw new Error('Claude did not finish');
}

// Second source: what is trending on X (Twitter) in the US. These become capsules that open
// a TikTok search for the same subject.
const X_PROMPT = () => `Today is ${today}. Use web search to find what is trending on X (Twitter) in the United States in the last 24 hours. Good sources are trend trackers such as trends24.in or getdaytrends.com and news coverage of what is trending on X.

Pick the 16 best that would be fun or interesting to look up on TikTok, and make sense to someone who has not seen them.
Make it a varied mix: at most 3 of them may be sports. Look for the rest in movies and TV, music and artists, celebrities, viral clips and memes, gaming, tech and gadgets, food, fashion, animals and big cultural moments. When a trend tracker is full of game hashtags, look further down the list or use entertainment news coverage instead.
Only pick trends that also have plenty of TikTok videos (sports moments, shows, movies, music, celebrities, viral clips, big events). Skip trends that are just text posts or jokes on X, like "Dear Santa" or "Happy Friday Eve".
The search words (kwEn) must name the specific story in 2-5 words, so a search shows this story and not everything about the name: "Jokic Lakers trade", not "Jokic"; "Luka 31 point quarter", not "Luka Doncic".
Skip: politics, politicians, elections, government, wars, tragedies, deaths, disasters, crime, violence, anything sexual, drugs, and trends centered on a private (non-public) person.

Return ONLY a JSON code block, nothing after it, in exactly this shape:
\`\`\`json
{"topics":[{"cat":"one of ${CATS.join(' | ')}","en":"short English name, max 5 words","zh":"同一个话题的简短中文名","kwEn":"2-5 words naming this specific story, for TikTok search","kwX":"what to type into X search to find posts about this exact story: the trending name plus 1-3 words that pin down the story and that most posts about it would contain (X only shows posts that contain every word), for example \"Jokic Lakers trade\"","kwZh":"中文搜索词","hookEn":"one short sentence on what it is","hookZh":"一句中文介绍","es":"mismo tema en español, nombre corto","hookEs":"una frase corta en español","kwEs":"Spanish TikTok search for the same trend: keep the tag, song or name as it is and add one or two Spanish words, for example \"boom clap sonido\" or \"eyetrend reto\"","source":"URL that shows it is trending on X"}]}
\`\`\``;

export function parseTopics(text) {
  const blocks = [...text.matchAll(/```json\s*([\s\S]*?)```/g)];
  const raw = blocks.length ? blocks[blocks.length - 1][1] : text;
  const data = JSON.parse(raw);
  return (data.topics || [])
    .filter((t) => t && CATS.includes(t.cat) &&
      FIELDS.every((f) => typeof t[f] === 'string' && t[f].trim() && t[f].length < 200))
    .slice(0, 15)
    .map((t) => ({ cat: t.cat, ...Object.fromEntries(FIELDS.map((f) => [f, t[f].trim()])), source: String(t.source || ''),
      es: String(t.es || '').trim().slice(0, 120), kwEs: spanishSearch(t), kwX: String(t.kwX || '').trim().slice(0, 120), hookEs: String(t.hookEs || '').trim().slice(0, 240),
      videos: (Array.isArray(t.videos) ? t.videos : []).map(cleanVideo).filter((v) => VIDEO.test(v)).slice(0, 5),
    }));
}

async function main() {
  if (!API_KEY) throw new Error('Set ANTHROPIC_API_KEY, or FOUNDRY_API_KEY and FOUNDRY_RESOURCE');
  if (FOUNDRY && !process.env.FOUNDRY_RESOURCE) throw new Error('Set FOUNDRY_RESOURCE (your Azure resource name)');
  const topics = parseTopics(await callClaude(PROMPT, 12));
  // No video links any more: the app always opens a TikTok search, which works reliably.
  for (const t of topics) t.videos = [];
  for (const t of topics) t.origin = 'tiktok';
  try {
    const rawX = parseTopics(await callClaude(X_PROMPT(), 10));
    // X trends are often mostly game hashtags: keep at most 3 sports so the mix stays varied.
    let sportsSeen = 0;
    const xTopics = rawX.filter((t) => (t.cat === 'Sports' ? ++sportsSeen <= 3 : true)).slice(0, 10);
    const have = new Set(topics.map((t) => t.en.toLowerCase()));
    for (const t of xTopics) {
      if (have.has(t.en.toLowerCase())) continue;
      topics.push({ ...t, videos: [], origin: 'x' });
    }
    console.log(`Added ${xTopics.length} topics trending on X.`);
  } catch (e) {
    console.log('X trends step failed, continuing without it:', e.message);
  }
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
