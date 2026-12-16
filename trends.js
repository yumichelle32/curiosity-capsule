import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATS } from './topics';
import { TRENDS_URL } from './config';

export const GOLD = '#f5b301';
const CACHE = 'capsule-trends-v1';
const FIELDS = ['en', 'zh', 'kwEn', 'kwZh', 'hookEn', 'hookZh'];
// Only real TikTok video links, e.g. https://www.tiktok.com/@someone/video/7451234567890123456
const VIDEO = /^https:\/\/www\.tiktok\.com\/@[A-Za-z0-9._]{1,40}\/video\/\d{8,25}$/;

// Accept only well-formed topics, so a bad file can never break the app.
function clean(data, today) {
  if (!data || !Array.isArray(data.topics) || typeof data.date !== 'string') return [];
  const age = (new Date(today) - new Date(data.date)) / 86400000;
  if (!(age >= -1 && age <= 2)) return []; // stale or bogus date
  return data.topics
    .filter((t) => t && CATS[t.cat] && FIELDS.every((f) => typeof t[f] === 'string' && t[f].length > 0 && t[f].length < 200))
    .slice(0, 12)
    .map((t) => ({
      ...Object.fromEntries(['cat', ...FIELDS].map((k) => [k, t[k]])),
      videos: Array.isArray(t.videos) ? t.videos.filter((v) => typeof v === 'string' && VIDEO.test(v)).slice(0, 3) : [],
      hot: true,
    }));
}

// force: skip any cached copy and ask the server for the newest list.
export async function loadTrends(today, force = false) {
  let cached = [];
  try { cached = clean(JSON.parse((await AsyncStorage.getItem(CACHE)) || 'null'), today); } catch (e) {}
  if (!TRENDS_URL) return cached;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 6000);
    const res = await fetch(`${TRENDS_URL}?${force ? 't=' + Date.now() : 'd=' + today}`, { signal: ctl.signal, cache: force ? 'no-store' : 'default' });
    clearTimeout(timer);
    const data = await res.json();
    const list = clean(data, today);
    if (list.length) {
      AsyncStorage.setItem(CACHE, JSON.stringify(data)).catch(() => {});
      return list;
    }
  } catch (e) {}
  return cached;
}

// Weekly links to real TikTok videos for the evergreen topics, keyed by topic name.
const VCACHE = 'capsule-videos-v1';
export async function loadVideos() {
  const pick = (data) => {
    const out = {};
    for (const [k, list] of Object.entries((data && data.videos) || {})) {
      if (Array.isArray(list)) out[k] = list.filter((v) => typeof v === 'string' && VIDEO.test(v)).slice(0, 3);
    }
    return out;
  };
  let cached = {};
  try { cached = pick(JSON.parse((await AsyncStorage.getItem(VCACHE)) || 'null')); } catch (e) {}
  if (!TRENDS_URL) return cached;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 6000);
    const res = await fetch(TRENDS_URL.replace(/trending\.json$/, 'videos.json') + '?w=' + Date.now().toString().slice(0, 6), { signal: ctl.signal });
    clearTimeout(timer);
    const data = await res.json();
    const out = pick(data);
    if (Object.keys(out).length) {
      AsyncStorage.setItem(VCACHE, JSON.stringify(data)).catch(() => {});
      return out;
    }
  } catch (e) {}
  return cached;
}
