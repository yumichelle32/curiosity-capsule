// Runs once a week (GitHub Actions). For every evergreen topic in topics.js, asks Claude
// (with web search) for up to 3 links to real, popular TikTok videos, and writes them to
// docs/videos.json. The app plays the first one when a capsule is opened.

import { readFile, writeFile } from 'node:fs/promises';
import { callClaude, VIDEO, cleanVideo, API_KEY, keepLiveVideos } from './generate-trends.mjs';

const OUT = new URL('../docs/videos.json', import.meta.url);
const BATCH = 6;

async function loadTopics() {
  const src = await readFile(new URL('../topics.js', import.meta.url), 'utf8');
  const json = src.slice(src.indexOf('export const TOPICS = ') + 'export const TOPICS = '.length).trim().replace(/;\s*$/, '');
  return JSON.parse(json);
}

const prompt = (topics) => `You find example TikTok videos for Curiosity Capsule, an app that shows people topics from outside their usual feed.

For each topic below, use web search (for example "site:tiktok.com <search term>") to find up to 6 popular, family-friendly TikTok videos, newest first that are a great first look at the topic. Links must look like https://www.tiktok.com/@username/video/1234567890123456789.
Only use links you actually saw in search results. Never make up or guess a link. Use an empty list if you found none.

Topics (name: search term):
${topics.map((t) => `- ${t.en}: ${t.kwEn}`).join('\n')}

Return ONLY a JSON code block, nothing after it:
\`\`\`json
{"videos":{"<topic name exactly as given>":["https://www.tiktok.com/@username/video/..."]}}
\`\`\``;

async function main() {
  if (!API_KEY) throw new Error('Set ANTHROPIC_API_KEY, or FOUNDRY_API_KEY and FOUNDRY_RESOURCE');
  const topics = await loadTopics();
  let old = {};
  try { old = JSON.parse(await readFile(OUT, 'utf8')).videos || {}; } catch (e) {}
  const videos = {};
  const stats = { live: 0, dead: 0, unchecked: 0 };
  for (let i = 0; i < topics.length; i += BATCH) {
    const batch = topics.slice(i, i + BATCH);
    try {
      const text = await callClaude(prompt(batch), 20);
      const blocks = [...text.matchAll(/```json\s*([\s\S]*?)```/g)];
      const data = JSON.parse(blocks.length ? blocks[blocks.length - 1][1] : text);
      for (const t of batch) {
        const found = (data.videos?.[t.en] || []).map(cleanVideo).filter((v) => VIDEO.test(v)).slice(0, 6);
        videos[t.en] = (await keepLiveVideos(found, stats)).slice(0, 3);
      }
    } catch (e) {
      console.log(`Batch ${i / BATCH + 1} failed (${e.message}); keeping last week's links.`);
      for (const t of batch) videos[t.en] = await keepLiveVideos(old[t.en] || [], stats);
    }
  }
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), videos }, null, 2) + '\n');
  console.log('Video links checked:', stats);
  const n = Object.values(videos).filter((v) => v.length).length;
  console.log(`Videos found for ${n} of ${topics.length} topics.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
