// Test: can a server read TikTok Creative Center's public trend data?
// Writes what it finds to docs/probe-creative-center.txt. No Claude API calls.
import { writeFileSync } from 'node:fs';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const BASE = 'https://ads.tiktok.com';
const targets = [
  ['hashtags page', `${BASE}/business/creativecenter/inspiration/popular/hashtag/pc/en?countryCode=US&period=7`],
  ['videos page', `${BASE}/business/creativecenter/inspiration/popular/pc/en?countryCode=US&period=7`],
  ['songs page', `${BASE}/business/creativecenter/inspiration/popular/music/pc/en?countryCode=US&period=7`],
  ['hashtag api', `${BASE}/creative_radar_api/v1/popular_trend/hashtag/list?page=1&limit=20&period=7&country_code=US&sort_by=popular`],
  ['video api', `${BASE}/creative_radar_api/v1/popular_trend/list?period=7&page=1&limit=20&order_by=vv&country_code=US`],
];

const out = [];
const log = (...a) => { const l = a.join(' '); console.log(l); out.push(l); };

for (const [name, url] of targets) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9', referer: `${BASE}/business/creativecenter/` } });
    const body = await res.text();
    log(`\n=== ${name} | HTTP ${res.status} | ${body.length} bytes | ${url}`);
    const next = body.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (next) {
      log('has __NEXT_DATA__ (' + next[1].length + ' chars)');
      const j = next[1];
      const tags = [...new Set([...j.matchAll(/"hashtag_name":"([^"]+)"/g)].map((m) => m[1]))].slice(0, 15);
      const vids = [...new Set([...j.matchAll(/"item_id":"?(\d{15,25})/g)].map((m) => m[1]))].slice(0, 10);
      const songs = [...new Set([...j.matchAll(/"title":"([^"]{2,60})"/g)].map((m) => m[1]))].slice(0, 10);
      log('hashtags:', tags.join(', ') || '(none)');
      log('video ids:', vids.join(', ') || '(none)');
      log('titles:', songs.join(' | ') || '(none)');
      log('keys sample:', [...new Set([...j.matchAll(/"([a-zA-Z_]{4,30})":/g)].map((m) => m[1]))].slice(0, 60).join(','));
    } else {
      log('no __NEXT_DATA__; first 400 chars:');
      log(body.slice(0, 400).replace(/\s+/g, ' '));
    }
  } catch (e) {
    log(`\n=== ${name} | ERROR ${e.message}`);
  }
}
writeFileSync(new URL('../docs/probe-creative-center.txt', import.meta.url), out.join('\n') + '\n');
