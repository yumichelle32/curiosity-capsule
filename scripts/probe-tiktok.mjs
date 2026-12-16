// Quick check: can this machine read a TikTok video page and its like count?
const urls = process.argv.slice(2);
for (const url of urls) {
  try {
    const res = await fetch(url, { headers: {
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      'accept-language': 'en-US,en;q=0.9' } });
    const html = await res.text();
    const m = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    const d = m && JSON.parse(m[1]).__DEFAULT_SCOPE__?.['webapp.video-detail'];
    const it = d?.itemInfo?.itemStruct;
    console.log(url, '| http', res.status, '| bytes', html.length, '| status', d?.statusCode, '| likes', it?.stats?.diggCount ?? it?.statsV2?.diggCount, '| plays', it?.stats?.playCount);
  } catch (e) { console.log(url, 'ERROR', e.message); }
}
