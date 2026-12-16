import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Easing, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import Machine from './Machine';
import { CATS, TOPICS } from './topics';
import { loadTrends, loadVideos, GOLD } from './trends';
import VideoPlayer from './VideoPlayer';

const KEY = 'capsule-state-v2';
const STR = {
  zh: {
    title: '每日兴趣盲盒', sub: '每天拧一次，开出一个你平时刷不到的话题。',
    streak: '连续天数', opened: '已开话题', closed: '今天的盲盒还没开',
    closedHint: '点一下扭蛋机，看看今天开出什么。', twist: '拧一下',
    open: (p) => `打开${p}搜索 →`, video: '▶ 看第一个视频', more: (p) => `在${p}搜更多`, watched: '我看过了', watchedDone: '✓ 已看过',
    swap: (n) => `换一个（剩 ${n} 次）`, copy: '复制搜索词', copied: '✓ 已复制',
    tipBefore: '看两三个视频就行，算法会记住你开始对它感兴趣了。', tipAfter: '明天再来开下一个。',
    prefs: '你平时常刷什么？', prefsHint: '点掉的类别，盲盒就不会开出来。',
    platform: '去哪里看', coll: '我的扭蛋收藏', collEmpty: '开过并看过的话题会出现在这里。',
    search: '搜索词', hot: '今日热点',
    ten: '开十个', tenSub: '5 个新东西 + 5 个今日热点', tenTitle: '今天的十连', tenUsed: '今天的十连已经开过了，明天再来。', go: '去看', fewHot: '今天的热点还没到齐，空位用新东西补上了。', openFail: '打不开，已复制搜索词，去 App 里粘贴吧。', copiedHint: '搜索词已复制，没跳到搜索页的话，在搜索框里粘贴就行。', allOut: '能开的话题都开完了，放开几个类别试试。',
  },
  en: {
    title: 'Daily curiosity capsule', sub: 'One twist a day. One topic your feed would never show you.',
    streak: 'Day streak', opened: 'Topics opened', closed: "Today's capsule is still closed",
    closedHint: 'Tap the machine and see what comes out.', twist: 'Twist it',
    open: (p) => `Search on ${p} →`, video: '▶ Watch the top video', more: (p) => `More on ${p}`, watched: 'I watched it', watchedDone: '✓ Watched',
    swap: (n) => `Swap (${n} left)`, copy: 'Copy term', copied: '✓ Copied',
    tipBefore: 'Two or three videos is enough. The algorithm will notice you are into it.', tipAfter: 'Come back tomorrow for the next one.',
    prefs: 'What do you already watch?', prefsHint: 'Tap a category to keep it out of your capsules.',
    platform: 'Watch on', coll: 'My capsule collection', collEmpty: 'Topics you open and watch land here.',
    search: 'Search', hot: 'Trending today',
    ten: 'Open 10', tenSub: '5 new things + 5 trending today', tenTitle: "Today's 10-pack", tenUsed: 'You opened your 10-pack today. Come back tomorrow.', go: 'Watch', fewHot: "Not enough trends today, so new topics fill the gaps.", openFail: "Couldn't open it. The search term is copied, paste it in the app.", copiedHint: 'Search term copied. If the app opens on its home screen, paste it into search.', allOut: 'Nothing left to open. Turn a few categories back on.',
  },
};

const PLATFORMS = {
  // The TikTok app's own link scheme opens the app directly; the web address is the fallback.
  tiktok: { name: 'TikTok', urls: (t) => [`snssdk1233://search/result?keyword=${encodeURIComponent(t.kwEn)}`, `https://www.tiktok.com/search?q=${encodeURIComponent(t.kwEn)}`], kw: (t) => t.kwEn },
  douyin: { name: '抖音', urls: (t) => [`snssdk1128://search/result?keyword=${encodeURIComponent(t.kwZh)}`, `https://www.douyin.com/search/${encodeURIComponent(t.kwZh)}`], kw: (t) => t.kwZh },
  youtube: { name: 'YouTube', urls: (t) => [`https://www.youtube.com/results?search_query=${encodeURIComponent(t.kwEn + ' shorts')}`], kw: (t) => t.kwEn },
};

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const seeded = (seed) => {
  let s = seed % 2147483647 || 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

const initial = (today) => ({
  date: today, cur: null, prev: null, rerolls: 0, done: false, hist: [], batch: null, batchDone: [],
  exclude: ['Food', 'Gaming', 'Beauty'], platform: 'tiktok', lang: null,
});

function AppInner() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const C = dark
    ? { bg: '#141a33', ink: '#f4f1e6', soft: '#b9bdd6', card: '#1f2747', line: '#3a4470' }
    : { bg: '#ffd23f', ink: '#1b1f3b', soft: '#5a4a12', card: '#fffaf0', line: '#1b1f3b' };
  const { width } = useWindowDimensions();
  const today = dayKey();
  const [S, setS] = useState(null);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState('');
  const knob = useRef(new Animated.Value(0)).current;
  const drop = useRef(new Animated.Value(0)).current;
  const cardIn = useRef(new Animated.Value(1)).current;
  const tenIn = useRef(new Animated.Value(1)).current;
  const [busy, setBusy] = useState(false);
  const [trends, setTrends] = useState([]);
  const [vids, setVids] = useState({});
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    (async () => {
      let st = initial(today);
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) st = { ...st, ...JSON.parse(raw) };
      } catch (e) {}
      if (st.date !== today) st = { ...st, date: today, cur: null, prev: null, rerolls: 0, done: false, batch: null, batchDone: [] };
      if (!st.lang) {
        const loc = Intl.DateTimeFormat().resolvedOptions().locale || 'en';
        st.lang = loc.startsWith('zh') ? 'zh' : 'en';
        if (st.lang === 'zh' && st.platform === 'tiktok' && !st.platformChosen) st.platform = 'douyin';
      }
      if (st.cur) drop.setValue(1);
      setS(st);
    })();
    loadTrends(today).then(setTrends);
    loadVideos().then(setVids);
  }, []);

  const update = (patch) => setS((cur) => {
    const next = { ...cur, ...patch };
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    return next;
  });

  if (!S) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  const L = STR[S.lang];
  const cat = (k) => CATS[k][S.lang];

  // Half of today's twists land on a gold "trending today" capsule when there is one.
  const pick = (st) => {
    const seen = new Set(st.hist.map((h) => h.en));
    const usable = (list) => {
      const ok = list.filter((x) => (x.hot || !st.exclude.includes(x.cat)) && x.en !== st.prev);
      const fresh = ok.filter((x) => !seen.has(x.en));
      return fresh.length ? fresh : ok;
    };
    const hot = usable(trends), base = usable(TOPICS);
    const r = seeded(+today.replace(/-/g, '') + st.rerolls * 977);
    const pool = hot.length && (r() < 0.5 || !base.length) ? hot : base;
    if (!pool.length) return null;
    return pool[Math.floor(r() * pool.length)];
  };

  const twist = (st = S) => {
    if (busy || st.cur) return;
    const i = pick(st);
    if (!i) { setMsg(L.allOut); return; }
    setBusy(true); setMsg(''); setCopied(false);
    knob.setValue(0); drop.setValue(0); cardIn.setValue(0);
    update({ ...st, cur: i, done: false });
    Animated.sequence([
      Animated.timing(knob, { toValue: 1, duration: 650, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }),
      Animated.timing(drop, { toValue: 1, duration: 600, easing: Easing.bounce, useNativeDriver: true }),
      Animated.spring(cardIn, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start(() => setBusy(false));
  };

  // The 10-pack: up to 5 trending capsules plus new evergreen topics, once a day.
  const openTen = () => {
    if (busy || S.batch) return;
    const seen = new Set(S.hist.map((h) => h.en));
    const r = seeded(+today.replace(/-/g, '') * 7 + 31);
    const shuffle = (a) => a.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    // Category filters apply to evergreen topics only; trending is what everyone is watching.
    const fresh = (list) => {
      const ok = list.filter((x) => (x.hot || !S.exclude.includes(x.cat)) && x.en !== S.cur?.en);
      const f = ok.filter((x) => !seen.has(x.en));
      return shuffle(f.length >= 5 ? f : [...f, ...ok.filter((x) => seen.has(x.en))]);
    };
    const hot = fresh(trends).slice(0, 5);
    const base = fresh(TOPICS).slice(0, 10 - hot.length);
    const batch = [];
    for (let i = 0; i < 10; i++) {
      if (hot[i]) batch.push(hot[i]);
      if (base[i]) batch.push(base[i]);
    }
    setBusy(true); setMsg(hot.length < 5 ? L.fewHot : '');
    knob.setValue(0); tenIn.setValue(0);
    update({ batch, batchDone: [] });
    Animated.sequence([
      Animated.timing(knob, { toValue: 3, duration: 1300, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.timing(tenIn, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start(() => { setBusy(false); knob.setValue(0); });
  };

  const watchBatch = (x) => {
    if (S.batchDone.includes(x.en)) return;
    update({
      batchDone: [...S.batchDone, x.en],
      hist: [{ d: today, en: x.en, zh: x.zh, cat: x.cat, hot: !!x.hot }, ...S.hist],
    });
  };

  const swap = () => {
    const st = { ...S, rerolls: S.rerolls + 1, prev: S.cur.en, cur: null };
    setS(st);
    twist(st);
  };

  const withVideos = (x) => (x && !x.hot ? { ...x, videos: vids[x.en] || [] } : x);
  const t = withVideos(S.cur);
  const P = PLATFORMS[S.platform];

  // Trending capsules can carry links to real top videos; those open straight in the TikTok app.
  // Capsules with real video links play the first video right inside the app.
  const openVideo = (x) => setPlaying(x);

  const openIt = async (x = t) => {
    // On desktop there is no phone app to deep-link into, so only web links are used.
    const urls = Platform.OS === 'web' ? P.urls(x).filter((u) => u.startsWith('http')) : P.urls(x);
    // Copy the search term first, so it can be pasted if the app opens on its home screen.
    Clipboard.setStringAsync(P.kw(x)).catch(() => {});
    if (Platform.OS !== 'web') setMsg(L.copiedHint);
    for (const url of urls) {
      try { await Linking.openURL(url); return; } catch (e) {}
    }
    await Clipboard.setStringAsync(P.kw(x));
    setMsg(L.openFail);
  };

  const copyIt = async () => {
    await Clipboard.setStringAsync(P.kw(t));
    setCopied(true);
  };

  const markDone = () => {
    if (S.done) return;
    update({ done: true, hist: [{ d: today, en: t.en, zh: t.zh, cat: t.cat, hot: !!t.hot }, ...S.hist] });
  };

  const toggleCat = (k) => {
    const ex = S.exclude.includes(k) ? S.exclude.filter((x) => x !== k) : [...S.exclude, k];
    if (ex.length > Object.keys(CATS).length - 2) return;
    update({ exclude: ex });
  };

  const streak = (() => {
    const days = new Set(S.hist.map((h) => h.d));
    const d = new Date(); let n = 0;
    if (!days.has(today)) d.setDate(d.getDate() - 1);
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  })();

  const mW = Math.min(width - 32, 300);
  const left = Math.max(1 - S.rerolls, 0);
  const box = [st.box, { backgroundColor: C.card, borderColor: C.line, shadowColor: C.line }];
  const btn = [st.btn, { backgroundColor: C.card, borderColor: C.line }];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={st.wrap}>
        <View style={st.head}>
          <View style={{ flex: 1 }}>
            <Text style={[st.h1, { color: C.ink }]}>{L.title}</Text>
            <Text style={[st.sub, { color: C.soft }]}>{L.sub}</Text>
          </View>
          <Pressable onPress={() => update({ lang: S.lang === 'zh' ? 'en' : 'zh' })} style={[btn, st.langBtn]} accessibilityRole="button">
            <Text style={[st.btnT, { color: C.ink }]}>{S.lang === 'zh' ? 'EN' : '中'}</Text>
          </Pressable>
        </View>

        <View style={st.pills}>
          {[[streak, L.streak], [S.hist.length, L.opened]].map(([n, l]) => (
            <View key={l} style={[st.pill, { backgroundColor: C.card, borderColor: C.line }]}>
              <Text style={[st.pillN, { color: C.ink }]}>{n}</Text>
              <Text style={[st.small, { color: C.soft }]}>{l}</Text>
            </View>
          ))}
        </View>

        <Pressable onPress={() => twist()} style={{ alignSelf: 'center', marginVertical: 8 }} accessibilityRole="button" accessibilityLabel={L.twist}>
          <Machine width={mW} knob={knob} drop={drop} hot={trends.length} color={t ? (t.hot ? GOLD : CATS[t.cat].color) : null} />
        </Pressable>

        <Pressable onPress={openTen} disabled={busy || !!S.batch}
          style={[st.btn, st.gold, { marginTop: 0, marginBottom: 16, paddingVertical: 8 }, S.batch && { opacity: 0.45 }]} accessibilityRole="button">
          <Text style={[st.btnT, { color: '#1b1f3b', fontSize: 18 }]}>{L.ten}</Text>
          <Text style={[st.small, { color: '#1b1f3b' }]}>{S.batch ? L.tenUsed : L.tenSub}</Text>
        </Pressable>

        <Animated.View style={[box, { opacity: cardIn, transform: [{ scale: cardIn.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
          {!t ? (
            <View>
              <Text style={[st.topic, { color: C.soft }]}>{L.closed}</Text>
              <Text style={[st.hook, { color: C.ink }]}>{L.closedHint}</Text>
              <Pressable onPress={() => twist()} style={[st.btn, st.red]}><Text style={[st.btnT, { color: '#fff' }]}>{L.twist}</Text></Pressable>
            </View>
          ) : (
            <View>
              <View style={[st.row, { gap: 8 }]}>
                {t.hot && <View style={[st.tag, { backgroundColor: GOLD }]}><Text style={[st.tagT, { color: '#1b1f3b' }]}>{L.hot}</Text></View>}
                <View style={[st.tag, { backgroundColor: CATS[t.cat].color }]}><Text style={st.tagT}>{cat(t.cat)}</Text></View>
              </View>
              <Text style={[st.topic, { color: C.ink }]}>{S.lang === 'zh' ? t.zh : t.en}</Text>
              <Text style={[st.hook, { color: C.ink }]}>{S.lang === 'zh' ? t.hookZh : t.hookEn}</Text>
              <Text style={[st.small, { color: C.soft, marginBottom: 14 }]}>{L.search}: {P.kw(t)}</Text>
              {t.videos?.length ? (
                <>
                  <Pressable onPress={() => openVideo(t)} style={[st.btn, st.black]}><Text style={[st.btnT, { color: '#fff' }]}>{L.video}</Text></Pressable>
                  <Pressable onPress={() => openIt()} style={btn}><Text style={[st.btnT, { color: C.ink }]}>{L.more(P.name)}</Text></Pressable>
                </>
              ) : (
                <Pressable onPress={() => openIt()} style={[st.btn, st.black]}><Text style={[st.btnT, { color: '#fff' }]}>{L.open(P.name)}</Text></Pressable>
              )}
              <View style={st.row}>
                <Pressable onPress={markDone} style={[btn, st.flex, S.done && st.green]}>
                  <Text style={[st.btnT, { color: S.done ? '#fff' : C.ink }]}>{S.done ? L.watchedDone : L.watched}</Text>
                </Pressable>
                <Pressable onPress={copyIt} style={[btn, st.flex]}>
                  <Text style={[st.btnT, { color: C.ink }]}>{copied ? L.copied : L.copy}</Text>
                </Pressable>
              </View>
              <Pressable onPress={swap} disabled={left <= 0 || S.done || busy} style={[btn, (left <= 0 || S.done) && { opacity: 0.4 }]}>
                <Text style={[st.btnT, { color: C.ink }]}>{L.swap(left)}</Text>
              </Pressable>
              <Text style={[st.small, { color: C.soft, marginTop: 12 }]}>{S.done ? L.tipAfter : L.tipBefore}</Text>
            </View>
          )}
          {!!msg && <Text style={[st.small, { color: C.ink, marginTop: 10, fontWeight: '700' }]}>{msg}</Text>}
        </Animated.View>

        {S.batch && (
          <Animated.View style={[box, { marginTop: 18, opacity: tenIn }]}>
            <Text style={[st.h3, { color: C.ink }]}>{L.tenTitle}</Text>
            {S.batch.map(withVideos).map((x, i) => {
              const seenIt = S.batchDone.includes(x.en);
              return (
                <View key={x.en} style={[st.tenRow, i > 0 && { borderTopWidth: 1, borderColor: C.line + '33' }]}>
                  <View style={[st.dot, { borderColor: C.line, backgroundColor: x.hot ? GOLD : CATS[x.cat].color }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[st.capT, { color: C.ink }]}>{S.lang === 'zh' ? x.zh : x.en}</Text>
                    <Text style={[st.small, { color: C.soft }]}>{x.hot ? L.hot + ' · ' : ''}{cat(x.cat)}</Text>
                    <Text style={[st.small, { color: C.ink, marginTop: 2 }]}>{S.lang === 'zh' ? x.hookZh : x.hookEn}</Text>
                  </View>
                  <View style={{ gap: 6 }}>
                    <Pressable onPress={() => (x.videos?.length ? openVideo(x) : openIt(x))} style={[st.mini, st.black]}><Text style={[st.miniT, { color: '#fff' }]}>{x.videos?.length ? '▶' : L.go}</Text></Pressable>
                    <Pressable onPress={() => watchBatch(x)} style={[st.mini, { borderColor: C.line }, seenIt && st.green]}>
                      <Text style={[st.miniT, { color: seenIt ? '#fff' : C.ink }]}>✓</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </Animated.View>
        )}

        <View style={[box, { marginTop: 18 }]}>
          <Text style={[st.h3, { color: C.ink }]}>{L.platform}</Text>
          <View style={st.chips}>
            {Object.entries(PLATFORMS).map(([k, p]) => (
              <Pressable key={k} onPress={() => update({ platform: k, platformChosen: true })}
                style={[st.chip, { borderColor: C.line, backgroundColor: S.platform === k ? C.ink : 'transparent' }]}>
                <Text style={[st.chipT, { color: S.platform === k ? C.bg : C.ink }]}>{p.name}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[st.h3, { color: C.ink, marginTop: 16 }]}>{L.prefs}</Text>
          <Text style={[st.small, { color: C.soft, marginBottom: 10 }]}>{L.prefsHint}</Text>
          <View style={st.chips}>
            {Object.keys(CATS).map((k) => {
              const off = S.exclude.includes(k);
              return (
                <Pressable key={k} onPress={() => toggleCat(k)}
                  style={[st.chip, { borderColor: C.line, backgroundColor: off ? C.ink : 'transparent' }]}>
                  <Text style={[st.chipT, { color: off ? C.bg : C.ink, textDecorationLine: off ? 'line-through' : 'none' }]}>{cat(k)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={[st.h3, { color: C.ink, marginTop: 26 }]}>{L.coll}</Text>
        {S.hist.length === 0 && <Text style={[st.small, { color: C.soft }]}>{L.collEmpty}</Text>}
        <View style={st.grid}>
          {S.hist.map((h, i) => (
            <View key={h.d + i} style={[st.cap, { backgroundColor: C.card, borderColor: C.line }]}>
              <View style={[st.dot, { borderColor: C.line, backgroundColor: h.hot ? GOLD : CATS[h.cat]?.color || '#999' }]} />
              <View style={{ flex: 1 }}>
                <Text style={[st.capT, { color: C.ink }]}>{S.lang === 'zh' ? h.zh : h.en}</Text>
                <Text style={[st.small, { color: C.soft }]}>{h.d}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <VideoPlayer topic={playing} lang={S.lang} onClose={() => setPlaying(null)}
        onSearch={() => { const p = playing; setPlaying(null); openIt(p); }} />
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><AppInner /></SafeAreaProvider>;
}

const st = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 48, width: '100%', maxWidth: 560, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  h1: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5, lineHeight: 36 },
  sub: { fontSize: 16, marginTop: 4 },
  langBtn: { minWidth: 48, paddingHorizontal: 12 },
  pills: { flexDirection: 'row', gap: 10, marginTop: 14 },
  pill: { borderWidth: 2, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 14, alignItems: 'center' },
  pillN: { fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  small: { fontSize: 13 },
  box: { borderWidth: 2, borderRadius: 22, padding: 20, shadowOffset: { width: 5, height: 5 }, shadowOpacity: 1, shadowRadius: 0 },
  tag: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 },
  tagT: { color: '#fff', fontWeight: '700', fontSize: 14 },
  topic: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5, marginTop: 10, marginBottom: 6 },
  hook: { fontSize: 17, lineHeight: 24, marginBottom: 12 },
  btn: { borderWidth: 2, borderRadius: 14, minHeight: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  btnT: { fontSize: 16, fontWeight: '700' },
  red: { backgroundColor: '#e8322b', borderColor: '#b9221d' },
  black: { backgroundColor: '#111', borderColor: '#111' },
  green: { backgroundColor: '#16a36a', borderColor: '#0e7a4e' },
  gold: { backgroundColor: '#f5b301', borderColor: '#1b1f3b' },
  tenRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  mini: { borderWidth: 2, borderRadius: 10, minWidth: 64, minHeight: 36, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  miniT: { fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  h3: { fontSize: 17, fontWeight: '800', marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 2, borderRadius: 999, paddingHorizontal: 12, minHeight: 40, justifyContent: 'center' },
  chipT: { fontSize: 14, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  cap: { width: '48%', flexGrow: 1, borderWidth: 2, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2 },
  capT: { fontSize: 15, fontWeight: '700' },
});
