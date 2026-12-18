import { readFileSync } from 'node:fs';
// Runs once a day (GitHub Actions). Grows the blind-box keyword library:
// Claude adds everyday, general topics (tennis, baking, birds...); the app opens a live
// TikTok search for whichever keyword a capsule lands on, so results change every day.
// No web search is used here, so each run is cheap.

import { readFile, writeFile } from 'node:fs/promises';
import { callClaude, API_KEY } from './generate-trends.mjs';

const OUT = new URL('../docs/keywords.json', import.meta.url);
const PER_RUN = Number(process.env.KEYWORDS_PER_RUN || 60);
const MAX_LIBRARY = 3000;
const CATS = JSON.parse(readFileSync(new URL('./categories.json', import.meta.url), 'utf8'));

const prompt = (n, avoid) => `You fill a "blind box" for Curiosity Capsule, an app that sends people to a live TikTok search for something outside their usual feed.

Give ${n} everyday, general topics that are fun to WATCH on TikTok: things with lots of visual, satisfying, funny or impressive videos, at the level of "tennis", "basketball", "baking", "birds", "pottery", "chess", "camping", "jazz", "origami", "volcanoes", "otters", "glassblowing". One or two words each. Not too specific (no particular teams, people, brands, places or techniques), and not too broad (not just "sports" or "food").
Never abstract, school-subject or news-desk topics such as "tech and society", "biology", "inflation", "workplace news", "study tips", "financial literacy", "motivation", "customer service": they make boring search results. Ask yourself: would searching this on TikTok show something people stop scrolling for? If not, skip it.
Spread them evenly across these areas: ${CATS.filter((c) => c !== 'News').join(', ')}. Do not repeat any of these: ${avoid.join('; ') || 'none'}.
Keep everything family-friendly. Skip violence, sexual content, drugs, dangerous stunts and politics.

For each topic give the name, a one-line hook, and the words to type into TikTok search (usually just the topic itself).

Return ONLY a JSON code block, nothing after it:
\`\`\`json
{"topics":[{"cat":"one of ${CATS.filter((c) => c !== 'News').join(' | ')}","en":"English name","zh":"中文名","hookEn":"one short sentence on why it is worth a look","hookZh":"一句中文介绍","es":"nombre en español","hookEs":"una frase corta en español","kwEs":"términos de búsqueda en TikTok en español","kwEn":"TikTok search words","kwZh":"中文搜索词"}]}
\`\`\``;

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Word stems, so "Tide Pools" and "tide pool exploring" share {tide, pool}.
const stems = (s) => new Set(norm(s).split(' ').filter((w) => w && !['and', 'of', 'the', 'a', 'in'].includes(w))
  .map((w) => w.replace(/ing$/, '').replace(/s$/, '')));
// Near-duplicate: same Chinese name, or one name's word stems all appear in the other's.
const isNearDup = (t, lib) => lib.some((o) => {
  if (o.zh && t.zh && o.zh === t.zh) return true;
  const a = stems(t.en), b = stems(o.en);
  if (!a.size || !b.size) return false;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  return [...small].every((w) => big.has(w));
});

async function main() {
  if (!API_KEY) throw new Error('Set ANTHROPIC_API_KEY, or FOUNDRY_API_KEY and FOUNDRY_RESOURCE');
  let lib = [];
  try { lib = JSON.parse(await readFile(OUT, 'utf8')).topics || []; } catch (e) {}
  const seen = new Set(lib.map((t) => norm(t.en)));
  // Show Claude a random sample of what exists, so new ones don't repeat it.
  const sample = lib.map((t) => t.en).slice(0, 600);
  let topics = [];
  try {
    const text = await callClaude(prompt(PER_RUN, sample), 0);
    const blocks = [...text.matchAll(/```json\s*([\s\S]*?)```/g)];
    topics = JSON.parse(blocks.length ? blocks[blocks.length - 1][1] : text).topics || [];
  } catch (e) {
    // Keep going: the Spanish backfill below can still run.
    console.log('New keywords step failed:', e.message);
  }
  const today = new Date().toISOString().slice(0, 10);
  const fresh = [];
  for (const t of topics) {
    if (!CATS.includes(t.cat) || !t.en || !t.zh || !t.kwEn) continue;
    const k = norm(t.en);
    if (!k || seen.has(k) || isNearDup(t, [...lib, ...fresh])) continue;
    seen.add(k);
    fresh.push({
      cat: t.cat, en: String(t.en).slice(0, 60), zh: String(t.zh).slice(0, 40),
      hookEn: String(t.hookEn || '').slice(0, 160), hookZh: String(t.hookZh || '').slice(0, 80),
      kwEn: String(t.kwEn).slice(0, 80), kwZh: String(t.kwZh || t.zh).slice(0, 40), added: today,
      es: String(t.es || '').slice(0, 60), kwEs: String(t.kwEs || '').slice(0, 80), hookEs: String(t.hookEs || '').slice(0, 160),
    });
  }
  // Older entries were written before Spanish was added: translate up to 500 per run.
  const todo = lib.filter((t) => !t.es || !t.kwEs).slice(0, 500);
  for (let i = 0; i < todo.length; i += 100) {
    const batch = todo.slice(i, i + 100);
    try {
      const reply = await callClaude(`Translate each topic name and hook into natural, short Latin American Spanish for a US audience, and give kwEs: what a Spanish speaker would type in TikTok search to find videos on it.
Return ONLY a JSON code block: {"items":[{"i":0,"es":"nombre","hookEs":"frase","kwEs":"búsqueda"}]} with one item per input, same i.

${JSON.stringify(batch.map((t, i) => ({ i, en: t.en, hookEn: t.hookEn, kwEn: t.kwEn })))}`, 0);
      const m = [...reply.matchAll(/```json\s*([\s\S]*?)```/g)];
      const items = JSON.parse(m.length ? m[m.length - 1][1] : reply).items || [];
      for (const it of items) {
        const t = batch[it.i];
        if (t && it.es) { t.es = String(it.es).slice(0, 60); t.hookEs = String(it.hookEs || '').slice(0, 160); t.kwEs = String(it.kwEs || '').slice(0, 80); }
      }
      console.log(`Translated ${items.length} older keywords to Spanish.`);
    } catch (e) {
      console.log('Spanish backfill batch failed:', e.message);
    }
  }
  const all = [...fresh, ...lib].slice(0, MAX_LIBRARY);
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), topics: all }, null, 2) + '\n');
  console.log(`Added ${fresh.length} new keywords; library now has ${all.length}.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
