// Runs once a day (GitHub Actions). Builds the random "blind box" video pool:
// 1. Claude invents many random, niche themes and finds TikTok videos for them with web search.
// 2. Every video page is opened to read TikTok's own data; only live videos with
//    MIN_LIKES..MAX_LIKES likes are kept.
// 3. The result is merged with earlier days into docs/pool.json, which the app draws from.

import { readFile, writeFile } from 'node:fs/promises';
import { callClaude, VIDEO, cleanVideo, API_KEY, fetchVideo } from './generate-trends.mjs';

const OUT = new URL('../docs/pool.json', import.meta.url);
const MIN_LIKES = Number(process.env.MIN_LIKES || 500);
const MAX_LIKES = Number(process.env.MAX_LIKES || 10000);
const ROUNDS = Number(process.env.POOL_ROUNDS || 4);
const KEEP_DAYS = 14;
const MAX_POOL = 800;
const CATS = ['Nature', 'Crafts', 'Science', 'World', 'History', 'Sports', 'Art', 'Odd jobs', 'Food', 'Gaming', 'Beauty'];

const prompt = (round, avoid) => `You fill a "blind box" for Curiosity Capsule, an app that shows people random TikTok videos from far outside their usual feed.

Round ${round}. Invent 12 random, very different, niche themes, spread across these areas: ${CATS.join(', ')}. Think of small hobbies, local traditions, unusual jobs, odd skills, tiny communities, specific places. Avoid anything already viral or mainstream, and avoid these themes already used: ${avoid.slice(0, 80).join('; ') || 'none'}.

For each theme, use web search (for example "site:tiktok.com <theme>") to find up to 4 TikTok videos by small, everyday creators (not celebrities or big brands). Links must look like https://www.tiktok.com/@username/video/1234567890123456789. Only use links you actually saw in search results; never make one up.
Keep everything family-friendly. Skip violence, tragedies, sexual content, drugs, dangerous stunts and politics.

Return ONLY a JSON code block, nothing after it:
\`\`\`json
{"themes":[{"cat":"one of ${CATS.join(' | ')}","en":"short English theme name","zh":"简短中文名","hookEn":"one short sentence on why it is worth a look","hookZh":"一句中文介绍","kwEn":"TikTok search words","kwZh":"中文搜索词","videos":["https://www.tiktok.com/@username/video/..."]}]}
\`\`\``;

async function main() {
  if (!API_KEY) throw new Error('Set ANTHROPIC_API_KEY, or FOUNDRY_API_KEY and FOUNDRY_RESOURCE');
  const today = new Date().toISOString().slice(0, 10);
  let old = [];
  try { old = JSON.parse(await readFile(OUT, 'utf8')).videos || []; } catch (e) {}
  const cutoff = Date.now() - KEEP_DAYS * 86400000;
  old = old.filter((v) => new Date(v.added).getTime() > cutoff);
  const have = new Set(old.map((v) => v.url));
  const usedThemes = [...new Set(old.map((v) => v.en))];

  const fresh = [];
  const stats = { found: 0, live: 0, inRange: 0, tooFew: 0, tooMany: 0, dead: 0, unreadable: 0 };
  for (let r = 1; r <= ROUNDS; r++) {
    let themes = [];
    try {
      const text = await callClaude(prompt(r, [...usedThemes, ...fresh.map((v) => v.en)]), 25);
      const blocks = [...text.matchAll(/```json\s*([\s\S]*?)```/g)];
      themes = JSON.parse(blocks.length ? blocks[blocks.length - 1][1] : text).themes || [];
    } catch (e) {
      console.log(`Round ${r} failed: ${e.message}`);
      continue;
    }
    for (const t of themes) {
      if (!CATS.includes(t.cat) || !t.en || !t.zh) continue;
      const urls = (t.videos || []).map(cleanVideo).filter((v) => VIDEO.test(v) && !have.has(v));
      for (const url of urls) {
        stats.found++;
        have.add(url);
        const v = await fetchVideo(url);
        await new Promise((res) => setTimeout(res, 400));
        if (!v) { stats.unreadable++; continue; }
        if (!v.live) { stats.dead++; continue; }
        stats.live++;
        if (v.likes < MIN_LIKES) { stats.tooFew++; continue; }
        if (v.likes > MAX_LIKES) { stats.tooMany++; continue; }
        stats.inRange++;
        fresh.push({
          url, likes: v.likes, author: v.author, desc: v.desc, added: today,
          cat: t.cat, en: String(t.en).slice(0, 60), zh: String(t.zh).slice(0, 40),
          hookEn: String(t.hookEn || '').slice(0, 160), hookZh: String(t.hookZh || '').slice(0, 80),
          kwEn: String(t.kwEn || t.en).slice(0, 80), kwZh: String(t.kwZh || t.zh).slice(0, 40),
        });
      }
    }
  }
  const videos = [...fresh, ...old].slice(0, MAX_POOL);
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), minLikes: MIN_LIKES, maxLikes: MAX_LIKES, videos }, null, 2) + '\n');
  console.log('Pool stats:', stats);
  console.log(`Added ${fresh.length} videos; pool now has ${videos.length}.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
