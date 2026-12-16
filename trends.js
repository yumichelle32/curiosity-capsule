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

// The random "blind box" pool: real TikTok videos with 500-10k likes, refreshed daily.
const PCACHE = 'capsule-pool-v1';
export async function loadPool() {
  const pick = (data) => ((data && Array.isArray(data.videos)) ? data.videos : [])
    .filter((v) => v && typeof v.url === 'string' && VIDEO.test(v.url) && CATS[v.cat] && v.en && v.zh)
    .map((v) => ({
      cat: v.cat, en: String(v.en), zh: String(v.zh), hookEn: String(v.hookEn || ''), hookZh: String(v.hookZh || ''),
      kwEn: String(v.kwEn || v.en), kwZh: String(v.kwZh || v.zh), likes: Number(v.likes) || 0,
      author: String(v.author || ''), videos: [v.url], key: v.url,
    }));
  let cached = [];
  try { cached = pick(JSON.parse((await AsyncStorage.getItem(PCACHE)) || 'null')); } catch (e) {}
  if (!TRENDS_URL) return cached;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    const res = await fetch(TRENDS_URL.replace(/trending\.json$/, 'pool.json') + '?d=' + new Date().toISOString().slice(0, 13), { signal: ctl.signal });
    clearTimeout(timer);
    const data = await res.json();
    const out = pick(data);
    if (out.length) {
      AsyncStorage.setItem(PCACHE, JSON.stringify(data)).catch(() => {});
      return out;
    }
  } catch (e) {}
  return cached;
}
