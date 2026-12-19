import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, AppState, Easing, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import Machine from './Machine';
import BadEgg, { GoldCapsule } from './BadEgg';
import EggFx from './EggFx';
import ShareCard from './ShareCard';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { CATS, GROUPS, TOPICS } from './topics';
import { loadTrends, loadKeywords, GOLD } from './trends';
import { THEMES, THEME_KEYS, themeFor, FONT_FILES } from './themes';
import { useFonts } from 'expo-font';
import CapsuleHero, { Contour } from './CapsuleHero';

const KEY = 'capsule-state-v3';
const DAILY_LIMIT = 10;
const MAX_BONUS = 5; // each day in a row adds one bonus twist, up to this many
const HIDE_DAYS = 90; // a capsule someone hates stays away this long, then can come back

// Test builds (TestFlight "beta" profile and the phone preview) get a reset button.
// The App Store build leaves EXPO_PUBLIC_TEST_TOOLS unset, so the button never ships.
const TEST_TOOLS = process.env.EXPO_PUBLIC_TEST_TOOLS === '1';

// Privacy policy and help pages (GitHub Pages, from the docs folder).
const SITE = 'https://yumichelle32.github.io/curiosity-capsule/';

// Languages the app speaks. Tap the button in the top corner to switch.
// Chinese is paused for now; its text stays in STR so it can come back by adding it here.
const LANGS = [{ k: 'en', short: 'EN', name: 'English' }, { k: 'es', short: 'ES', name: 'Español' }];

const STR = {
  zh: {
    title: '每日兴趣盲盒', sub: '拧一下，开出一个你平时刷不到的东西。',
    streak: '连续来了几天', opened: '已开话题', closed: '今天的盲盒还没开',
    closedHint: '点一下扭蛋机，看看开出什么。', twist: '拧一下',
    open: (p) => `打开${p}搜索 →`, video: '▶ 在 TikTok 看这个视频', more: (p) => `在${p}搜这个话题`,
    again: (n) => `再拧一个（今天还剩 ${n} 次）`, limit: (n) => `今天的 ${n} 次用完了，明天再来，连续来还有额外的扭蛋。`,
    tipBefore: '看两三个视频就行，算法会记住你开始对它感兴趣了。', tipAfter: '不错！再拧一个试试。',
    prefs: '跳过你常看的（可选）', prefsHint: '大部分扭蛋是热门。这里只影响探索类扭蛋：点掉你已经刷很多的类别。', settings: '设置',
    platform: '去哪里看', coll: '今天开过的', collEmpty: '',
    save: '★ 放进金蛋', saved: '★ 已放金蛋', goldFull: (n) => `${n} 颗金蛋已经放满了。先在下面长按一颗拿出来，才能放新的。`, hide: '✕ 讨厌，放进坏蛋', hideAsk: '只用在你真的很讨厌的东西上。它会消失 3 个月，之后偶尔还会再出现。确定吗？', hideYes: '确定，放进坏蛋', cancel: '取消', hideFull: (n) => `${n} 颗坏蛋已经放满了。先在下面恢复一颗，才能放新的。`, hiddenMsg: '已放进坏蛋，3 个月内不会再出现。', undo: '撤销', favs: '金蛋', favsEmpty: '在特别喜欢的扭蛋上点「★ 放进金蛋」，最多 10 颗。', favsHint: '点一下再去搜 · 长按拿出来', hiddenTitle: '坏蛋', hiddenHint: '讨厌的扭蛋会变成坏蛋，最多放 20 颗。3 个月后会自动变回好蛋，点一颗可以马上恢复。',
    welcome: (n, b, max) => n <= 1 ? '欢迎回来！明天再来，就能多拿 1 次扭蛋。' : `连续第 ${n} 天！今天多送你 ${b} 次扭蛋 🎁${max ? ' 已经是最多的奖励了，继续保持！' : ' 明天再来还会更多。'}`,
    rareTitle: 'Bravo！', rareSub: '抽到大热门了！', rareBadge: '★ 大热门', share: '分享', shareFooter: '你会扭到什么？ · Curiosity Capsule', shareFail: '没能生成图片，再试一次。',
    theme: '外观',
    language: '语言', reset: '重置今天的次数（测试版）', privacy: '隐私政策', support: '帮助与反馈',
    search: '搜索词', hot: 'TikTok 热门', hotX: 'X 上的热门', onX: '在 X 上看', xNote: '这是 X 上的热门，原帖在 X 上。', refreshing: '热门视频看完了，正在拿新的…', openFail: '打不开，已复制搜索词，去 App 里粘贴吧。', allOut: '能开的话题都开完了，放开几个类别试试。',
  },
  en: {
    title: 'Daily curiosity capsule', sub: 'Twist it. Get something your feed would never show you.',
    streak: 'Days in a row', opened: 'Topics opened', closed: "Today's capsule is still closed",
    closedHint: 'Tap the machine and see what comes out.', twist: 'Twist it',
    open: (p) => `Search on ${p} →`, video: '▶ Watch it on TikTok', more: (p) => `Search it on ${p}`,
    again: (n) => `Twist another (${n} left today)`, limit: (n) => `You've used all ${n} twists today. Come back tomorrow for more, and keep your streak for bonus twists.`,
    tipBefore: 'Two or three videos is enough. The algorithm will notice you are into it.', tipAfter: 'Nice! Twist another one.',
    prefs: 'Skip what you already watch (optional)', prefsHint: 'Most capsules are trending. This only changes the explore ones: turn off a group you already see all the time.', settings: 'Settings',
    platform: 'Watch on', coll: 'Opened today', collEmpty: '',
    search: 'Search', hot: 'Trending on TikTok', hotX: 'Trending on X', onX: 'See it on X', xNote: 'This is trending on X. See the original posts there.', refreshing: 'You watched all the trending videos. Getting new ones…', openFail: "Couldn't open it. The search term is copied, paste it in the app.", allOut: 'Nothing left to open. Turn a few categories back on.',
    save: '★ Gold capsule', saved: '★ Gold!', goldFull: (n) => `All ${n} gold capsule spots are full. Long-press one below to free a spot.`, hide: '✕ Hate it', hideAsk: "Only for things you really can't stand. It disappears for 3 months, then may show up now and then. Sure?", hideYes: 'Yes, make it a dud', cancel: 'Cancel', hideFull: (n) => `All ${n} dud spots are full. Bring one back below to add another.`, hiddenMsg: "Into the duds. You won't see it for 3 months.", undo: 'Undo', favs: 'Gold capsules', favsEmpty: 'Tap ★ Gold capsule on one you love. Up to 10.', favsHint: 'Tap to search again · hold to take out', hiddenTitle: 'Duds', hiddenHint: 'Capsules you hate become duds, up to 20. After 3 months they come back. Tap one to bring it back now.',
    welcome: (n, b, max) => n <= 1 ? 'Welcome! Come back tomorrow for a bonus twist.' : `Day ${n} in a row! +${b} bonus twist${b > 1 ? 's' : ''} today 🎁${max ? ' That is the max bonus. Keep it going!' : ' Come back tomorrow for even more.'}`,
    rareTitle: 'Bravo!', rareSub: 'You got a big trend!', rareBadge: '★ Big trend', share: 'Share', shareFooter: 'What will you get? · Curiosity Capsule', shareFail: "Couldn't make the picture. Try again.",
    theme: 'Look',
    language: 'Language', reset: "Reset today's twists (test version)", privacy: 'Privacy policy', support: 'Help & feedback',
  },
  es: {
    title: 'Cápsula de curiosidad', sub: 'Gira la máquina. Descubre algo que tu feed nunca te mostraría.',
    streak: 'Días seguidos', opened: 'Temas abiertos', closed: 'La cápsula de hoy sigue cerrada',
    closedHint: 'Toca la máquina y mira qué sale.', twist: 'Girar',
    open: (p) => `Buscar en ${p} →`, video: '▶ Verlo en TikTok', more: (p) => `Buscarlo en ${p}`,
    again: (n) => `Girar otra (quedan ${n} hoy)`, limit: (n) => `Ya usaste tus ${n} giros de hoy. Vuelve mañana y sigue tu racha para ganar giros extra.`,
    tipBefore: 'Con dos o tres videos basta. El algoritmo notará que te interesa.', tipAfter: '¡Bien! Gira otra.',
    prefs: 'Omite lo que ya ves (opcional)', prefsHint: 'La mayoría de las cápsulas son tendencias. Esto solo cambia las de explorar: desactiva un grupo que ya ves todo el tiempo.', settings: 'Ajustes',
    platform: 'Ver en', coll: 'Abiertas hoy', collEmpty: '',
    search: 'Buscar', hot: 'Tendencia en TikTok', hotX: 'Tendencia en X', onX: 'Verlo en X', xNote: 'Esto es tendencia en X. Mira las publicaciones originales allí.', refreshing: 'Ya viste todas las tendencias. Buscando nuevas…', openFail: 'No se pudo abrir. Copiamos el término; pégalo en la app.', allOut: 'No queda nada por abrir. Vuelve a activar algunas categorías.',
    save: '★ Cápsula dorada', saved: '★ ¡Dorada!', goldFull: (n) => `Las ${n} cápsulas doradas están llenas. Mantén pulsada una abajo para liberar un espacio.`, hide: '✕ No lo soporto', hideAsk: 'Solo para lo que de verdad no soportas. Desaparece 3 meses y luego puede volver de vez en cuando. ¿Seguro?', hideYes: 'Sí, rómpela', cancel: 'Cancelar', hideFull: (n) => `Los ${n} espacios de cápsulas rotas están llenos. Recupera una abajo para romper otra.`, hiddenMsg: 'A las cápsulas rotas. No la verás en 3 meses.', undo: 'Deshacer', favs: 'Cápsulas doradas', favsEmpty: 'Toca ★ Cápsula dorada en una cápsula que te encante. Hasta 10.', favsHint: 'Toca para buscar · mantén pulsado para sacar', hiddenTitle: 'Cápsulas rotas', hiddenHint: 'Las cápsulas que odias se rompen, hasta 20. A los 3 meses vuelven a estar bien. Toca una para recuperarla ya.',
    welcome: (n, b, max) => n <= 1 ? '¡Bienvenido! Vuelve mañana y gana un giro extra.' : `¡Día ${n} seguido! +${b} giro${b > 1 ? 's' : ''} extra hoy 🎁${max ? ' Ya tienes el máximo. ¡Sigue así!' : ' Vuelve mañana y habrá más.'}`,
    rareTitle: '¡Bravo!', rareSub: '¡Te salió una gran tendencia!', rareBadge: '★ Gran tendencia', share: 'Compartir', shareFooter: '¿Qué te saldrá a ti? · Curiosity Capsule', shareFail: 'No se pudo crear la imagen. Inténtalo otra vez.',
    theme: 'Apariencia',
    language: 'Idioma', reset: 'Reiniciar giros de hoy (versión de prueba)', privacy: 'Política de privacidad', support: 'Ayuda y comentarios',
  },
};

// Quotes, hashtags and other symbols can make TikTok's search come up empty, so they are removed.
// Apostrophes are kept (they're, Patrick's): only a curly one is straightened.
const cleanKw = (s) => String(s || '').replace(/[‘’]/g, "'").replace(/[“”"#@!?,.:;()\[\]{}|*~^`<>]/g, ' ').replace(/\s+/g, ' ').trim();

const PLATFORMS = {
  // snssdk1233://search?keyword= opens TikTok's in-app search results (tested on iPhone, Dec 2026); the web address is the fallback.
  tiktok: { name: 'TikTok', urls: (t) => [`snssdk1233://search?keyword=${encodeURIComponent(cleanKw(t.q))}`, `https://www.tiktok.com/search?q=${encodeURIComponent(cleanKw(t.q))}`], kw: (t) => cleanKw(t.q) },
  // Instagram has no search link; its app opens hashtag pages (words joined, no spaces).
  instagram: { name: 'Instagram', urls: (t) => [`instagram://tag?name=${encodeURIComponent(cleanKw(t.q).replace(/[\s'\-&+\/=%$]/g, '').toLowerCase())}`, `https://www.instagram.com/explore/tags/${encodeURIComponent(cleanKw(t.q).replace(/[\s'\-&+\/=%$]/g, '').toLowerCase())}/`], kw: (t) => '#' + cleanKw(t.q).replace(/[\s'\-&+\/=%$]/g, '').toLowerCase() },
  youtube: { name: 'YouTube', urls: (t) => [`https://www.youtube.com/results?search_query=${encodeURIComponent(cleanKw(t.q) + ' shorts')}`], kw: (t) => cleanKw(t.q) },
  x: { name: 'X', urls: (t) => [`twitter://search?query=${encodeURIComponent(cleanKw(t.q))}`, `https://x.com/search?q=${encodeURIComponent(cleanKw(t.q))}`], kw: (t) => cleanKw(t.q) },
};

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;


// Every video of every trending topic is its own gold capsule.
// One gold capsule per trending topic; opening it plays the topic's best video if it has one.
// One id per capsule, for favorites and hidden ones (trends and keywords alike).
const idOf = (x) => x.key || 'kw:' + String(x.en || '').toLowerCase();
const hotCapsules = (trends) => trends.map((t) => ({ ...t, key: 'topic:' + t.en.toLowerCase() }));


// A new day: twists refill and the gentle streak moves on.
// A day in a row adds one; a missed day only takes one away (never back to zero).
// People who used the app before streaks existed have no lastVisit yet, so their last
// day of use (date) counts instead.
const newDay = (st, today) => {
  const last = st.lastVisit || st.date;
  const gap = last ? Math.round((new Date(today) - new Date(last)) / 864e5) : 0;
  const prev = st.run || 1;
  const run = !last ? 1 : gap <= 1 ? prev + 1 : Math.max(1, prev - (gap - 1));
  return { ...st, date: today, cur: null, count: 0, done: false, lastVisit: today, run, bonus: Math.min(run - 1, MAX_BONUS), welcome: true };
};

const initial = (today) => ({
  date: today, cur: null, count: 0, done: false, hist: [], seenHot: [], recent: [], favs: [], hidden: [],
  exclude: [], platform: 'tiktok', lang: null,
});

function AppInner() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  useFonts(FONT_FILES); // text falls back to the phone's font until these are ready
  const [themeKey, setThemeKey] = useState('sunny');
  const T = themeFor(themeKey, dark);
  const C = T.C;
  const st = useMemo(() => makeStyles(T), [themeKey, dark]);
  const { width } = useWindowDimensions();
  const today = dayKey();
  const [S, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const knob = useRef(new Animated.Value(0)).current;
  const drop = useRef(new Animated.Value(0)).current;
  const cardIn = useRef(new Animated.Value(1)).current;
  const fxP = useRef(new Animated.Value(0)).current;
  const shareRef = useRef(null);
  const [fx, setFx] = useState(null); // { type: 'gold' | 'bad', color } while its animation plays
  const playFx = (type, color) => {
    if (!T.motion) return; // the Large text look keeps things calm
    fxP.stopAnimation(); fxP.setValue(0); setFx({ type, color });
    const ms = { gold: 1100, bad: 1300, rare: 2000 }[type];
    Animated.timing(fxP, { toValue: 1, duration: ms, easing: type === 'rare' ? Easing.linear : Easing.out(Easing.quad), useNativeDriver: true })
      .start(({ finished }) => finished && setFx(null));
  };
  const shake = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const [busy, setBusy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showBad, setShowBad] = useState(false);
  const [showGold, setShowGold] = useState(false);
  const [undo, setUndo] = useState(null);
  const [askHide, setAskHide] = useState(null); // capsule waiting for "never again" confirmation // capsule just hidden, so it can be brought back
  const [trends, setTrends] = useState([]);
  const [pool, setPool] = useState([]);
  const lastRefresh = useRef(0);

  useEffect(() => {
    (async () => {
      let st = initial(today);
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) st = { ...st, ...JSON.parse(raw) };
      } catch (e) {}
      if (st.date !== today) st = newDay(st, today);
      if (!LANGS.some((l) => l.k === st.lang)) {
        const loc = Intl.DateTimeFormat().resolvedOptions().locale || 'en';
        st.lang = loc.startsWith('es') ? 'es' : 'en';
      }
      if (!PLATFORMS[st.platform]) st.platform = 'tiktok';
      // Hidden capsules come back after HIDE_DAYS, so nobody builds a permanent bubble.
      st.hidden = (st.hidden || []).filter((h) => !h.at || Date.now() - h.at < HIDE_DAYS * 864e5);
      if (st.cur) drop.setValue(1);
      setThemeKey(themeFor(st.theme).key);
      setS(st);
    })();
    loadTrends(today).then(setTrends);
    loadKeywords().then(setPool);
    lastRefresh.current = Date.now();
    // Coming back to the app: if the last check was over 30 minutes ago, fetch the newest
    // trending videos and keywords (the server updates trending twice a day).
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      // The phone kept the app open past midnight: start the new day without a restart.
      const now = dayKey();
      setS((cur) => {
        if (!cur || cur.date === now) return cur;
        const next = newDay(cur, now);
        AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        drop.setValue(0);
        return next;
      });
      if (Date.now() - lastRefresh.current < 30 * 60 * 1000) return;
      lastRefresh.current = Date.now();
      loadTrends(dayKey(), true).then((t) => t.length && setTrends(t));
      loadKeywords().then((k) => k.length && setPool(k));
    });
    return () => sub.remove();
  }, []);

  const update = (patch) => setS((cur) => {
    const next = { ...cur, ...patch };
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    return next;
  });

  if (!S) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  const L = STR[S.lang];
  const cat = (k) => CATS[k][S.lang] || CATS[k].en;
  // Topic text in the chosen language; English when a translation is missing.
  // What to type in the search box: Spanish term for Spanish users, English otherwise.
  // What to type in the search box: Spanish term for Spanish users, English otherwise.
  // On X, trends carry a longer search (kwX) so X shows posts about that exact story.
  const withQ = (x, plat) => ({ ...x, q: (plat === PLATFORMS.x && x.kwX) || (S.lang === 'es' && x.kwEs) || x.kwEn });
  const nameOf = (x) => (S.lang === 'zh' ? x.zh : S.lang === 'es' ? x.es : x.en) || x.en;
  const hookOf = (x) => (S.lang === 'zh' ? x.hookZh : S.lang === 'es' ? x.hookEs : x.hookEn) || x.hookEn;

  const pick = (st, hotList) => {
    const hidden = new Set((st.hidden || []).filter((h) => !h.at || Date.now() - h.at < HIDE_DAYS * 864e5).map((h) => h.id));
    const hot = hotList.filter((x) => !st.seenHot.includes(x.key) && !hidden.has(idOf(x)));
    // Blind-box draws come from the server's keyword library; the built-in topics are only a fallback.
    const source = pool.length ? pool : TOPICS;
    const allowed = source.filter((x) => !st.exclude.includes(x.cat) && !hidden.has(idOf(x)));
    const unseen = allowed.filter((x) => !st.recent.includes(x.en));
    // Everything seen already: draw from the third that was seen longest ago.
    const oldest = [...allowed].sort((p, q) => st.recent.indexOf(q.en) - st.recent.indexOf(p.en))
      .slice(0, Math.max(1, Math.ceil(allowed.length / 3)));
    const base = unseen.length ? unseen : oldest;
    // About 8 in 10 twists are trending, 2 in 10 are explore keywords.
    const useHot = hot.length && (Math.random() < 0.8 || !base.length);
    const bag = useHot ? hot : base;
    if (!bag.length) return null;
    return bag[Math.floor(Math.random() * bag.length)];
  };

  const twist = async () => {
    if (busy || S.count >= DAILY_LIMIT + (S.bonus || 0)) return;
    setBusy(true); setMsg(''); setUndo(null); setAskHide(null);
    let hotList = hotCapsules(trends);
    // All trending videos watched: ask the server for the newest list before picking.
    if (trends.length && !hotList.some((x) => !S.seenHot.includes(x.key)) && Date.now() - lastRefresh.current > 10 * 60 * 1000) {
      lastRefresh.current = Date.now();
      setMsg(L.refreshing);
      const fresh = await loadTrends(today, true);
      setTrends(fresh);
      hotList = hotCapsules(fresh);
      setMsg('');
    }
    const i = pick(S, hotList);
    if (!i) { setBusy(false); setMsg(L.allOut); return; }
    knob.setValue(0); drop.setValue(0); pop.setValue(0); cardIn.setValue(0);
    update({
      cur: i, done: false, count: S.count + 1,
      seenHot: i.hot ? [i.key, ...S.seenHot].slice(0, 500) : S.seenHot,
      // Keywords can come back, but not until many others have been drawn.
      // A keyword only comes back after every other keyword in the library has been drawn.
      recent: i.hot ? S.recent : [i.en, ...S.recent].slice(0, Math.max(25, (pool.length || TOPICS.length) - 1)),
    });
    // 1. Knob spins three times while the machine shakes, with a click you can feel on each tick.
    const buzz = (fn) => { if (Platform.OS !== 'web') fn().catch(() => {}); };
    const ticks = setInterval(() => buzz(() => Haptics.selectionAsync()), 110);
    const wobble = (to, ms) => Animated.timing(shake, { toValue: to, duration: ms, useNativeDriver: true });
    Animated.sequence([
      Animated.parallel([
        Animated.timing(knob, { toValue: 3, duration: 1150, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.sequence([wobble(1, 70), wobble(-1, 140), wobble(1, 140), wobble(-0.8, 140), wobble(0.8, 140), wobble(-0.5, 140), wobble(0.4, 140), wobble(0, 100)]),
      ]),
    ]).start(() => {
      clearInterval(ticks);
      // 2. Capsule drops and bounces in the chute.
      Animated.timing(drop, { toValue: 1, duration: 650, easing: Easing.bounce, useNativeDriver: true }).start(() => {
        buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
        // 3. It pops open with a burst; gold (trending) capsules hit harder.
        setTimeout(() => {
          buzz(() => (i.hot ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)));
          Animated.parallel([
            Animated.timing(pop, { toValue: 1, duration: i.hot ? 900 : 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            // 4. The card springs up out of the capsule.
            Animated.sequence([Animated.delay(180), Animated.spring(cardIn, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true })]),
          ]).start(() => setBusy(false));
          // 5. Trending capsules are the rare ones: "Bravo!" over the card and a drum-roll of taps.
          if (i.hot) {
            setTimeout(() => {
              playFx('rare');
              [0, 110, 220, 330, 520].forEach((ms, k) => setTimeout(() => buzz(() => (k === 4
                ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))), ms));
            }, 300);
          }
        }, 120);
      });
    });
  };

  const t = S.cur;
  // A platform saved by an older version (e.g. Douyin) falls back to TikTok.
  const P = PLATFORMS[S.platform] || PLATFORMS.tiktok;

  // Tapping anywhere on the capsule card does its main action.
  const go = () => {
    if (!t) return;
    // Everything opens as a search: TikTok often ignores links to a single video
    // while it is open in the background, but search links always work.
    openIt();
    markDone();
  };

  const openIt = async (x0 = t, plat = P) => {
    const x = withQ(x0, plat);
    // On desktop there is no phone app to deep-link into, so only web links are used.
    let urls = Platform.OS === 'web' ? plat.urls(x).filter((u) => u.startsWith('http')) : plat.urls(x);
    // Test switch: try TikTok's web search link first (iOS hands it to the TikTok app).
    if (plat === PLATFORMS.tiktok && S.ttWeb) urls = [...urls].reverse();
    // No automatic copy to the clipboard here: TikTok reads the clipboard when it opens,
    // which can stop it from following the link.
    for (const url of urls) {
      try { await Linking.openURL(url); return; } catch (e) {}
    }
    await Clipboard.setStringAsync(plat.kw(x));
    setMsg(L.openFail);
  };


  // Favorites and hidden capsules are stored with everything needed to show or search them later.
  const snap = (x) => ({ id: idOf(x), en: x.en, zh: x.zh, es: x.es, cat: x.cat, hot: !!x.hot, origin: x.origin,
    kwEn: x.kwEn, kwEs: x.kwEs, kwX: x.kwX, hookEn: x.hookEn, hookEs: x.hookEs, hookZh: x.hookZh });
  const isFav = (x) => (S.favs || []).some((f) => f.id === idOf(x));
  const toggleFav = (x) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    if (!isFav(x) && (S.favs || []).length >= MAX_GOLD) { setMsg(L.goldFull(MAX_GOLD)); return; }
    if (!isFav(x)) {
      playFx('gold');
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    update({ favs: isFav(x) ? S.favs.filter((f) => f.id !== idOf(x)) : [snap(x), ...(S.favs || [])] });
  };
  // Removing is meant for the rare thing someone can't stand: it asks first and is capped,
  // so the app can't slowly turn into a new filter bubble.
  const MAX_HIDDEN = 20;
  const MAX_GOLD = 10;
  const hideIt = (x) => {
    setAskHide(null);
    playFx('bad', T.capsule ? (x.hot ? T.capsule.hot : T.capsule.top) : x.hot ? GOLD : CATS[x.cat]?.color || '#999');
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}), 550); // the crack
    }
    update({ hidden: [{ ...snap(x), at: Date.now() }, ...(S.hidden || []).filter((h) => h.id !== idOf(x))].slice(0, 500),
      favs: (S.favs || []).filter((f) => f.id !== idOf(x)) });
    setUndo(snap(x));
  };
  // Turn the current capsule into a 1080x1350 picture and open the share sheet.
  const shareIt = async () => {
    try {
      if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
      const uri = await captureRef(shareRef, { format: 'png', quality: 1, result: 'tmpfile', width: 1080, height: 1350 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: L.share });
    } catch (e) {
      setMsg(L.shareFail);
    }
  };
  const unhide = (id) => { update({ hidden: (S.hidden || []).filter((h) => h.id !== id) }); setUndo(null); };

  const markDone = () => {
    if (S.done) return;
    update({ done: true, hist: [{ d: today, ...snap(t) }, ...S.hist].slice(0, 500) });
  };

  const groupOff = (g) => g.cats.every((c) => S.exclude.includes(c));
  const toggleGroup = (g) => {
    const ex = groupOff(g) ? S.exclude.filter((x) => !g.cats.includes(x)) : [...new Set([...S.exclude, ...g.cats])];
    if (GROUPS.every((x) => x.cats.every((c) => ex.includes(c)))) return; // keep at least one group on
    update({ exclude: ex });
  };


  const mW = Math.min(width - 32, 300);
  const limit = DAILY_LIMIT + (S.bonus || 0);
  const left = Math.max(limit - S.count, 0);
  const hotLeft = hotCapsules(trends).filter((x) => !S.seenHot.includes(x.key)).length;
  const box = [st.box, { backgroundColor: C.card, borderColor: C.line, shadowColor: T.boxShadow === 'soft' ? '#5a3a2a' : C.line }];
  const btn = [st.btn, { backgroundColor: T.btn2 ? T.btn2.bg : C.card, borderColor: C.line }];
  // Capsule colors come from the look's own palette when it has one.
  const capColor = (c) => (T.machine?.caps ? T.machine.caps[Math.max(0, Object.keys(CATS).indexOf(c)) % T.machine.caps.length] : CATS[c]?.color || '#999');
  // How a tag looks depends on the look: solid color, soft tint, outlined, or just colored text.
  const tagStyle = (color, hot) => {
    const h = T.hotTag || { bg: GOLD, fg: '#1b1f3b' };
    if (T.tags === 'text') return [{ backgroundColor: 'transparent', paddingHorizontal: 0 }, { color: hot ? h.fg : C.soft }];
    if (T.tags === 'outline') return [{ backgroundColor: 'transparent', borderWidth: 1, borderColor: hot ? h.fg : C.line }, { color: hot ? h.fg : C.soft }];
    if (hot) return [{ backgroundColor: h.bg }, { color: h.fg }];
    if (T.catTag) return [{ backgroundColor: T.catTag.bg }, { color: T.catTag.fg }];
    if (T.tags === 'soft') return [{ backgroundColor: color + '22' }, { color }];
    return [{ backgroundColor: color }, null];
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      <StatusBar style={T.isDark ? 'light' : 'dark'} />
      {T.pattern === 'contour' && <Contour color={T.primary} />}
      <ScrollView contentContainerStyle={st.wrap}>
        <View style={st.head}>
          <View style={{ flex: 1 }}>
            {!!T.kicker && <Text style={[st.kicker, { color: T.kickerColor || C.soft }]}>{T.kicker[S.lang] || T.kicker.en}</Text>}
            <Text style={[st.h1, { color: C.ink }]}>{L.title}{T.decor ? ' ' + T.decor : ''}</Text>
            <Text style={[st.sub, { color: C.soft }]}>{L.sub}</Text>
          </View>
          <Pressable onPress={() => update({ lang: LANGS[(LANGS.findIndex((l) => l.k === S.lang) + 1) % LANGS.length].k })} style={[btn, st.langBtn]} accessibilityRole="button" accessibilityLabel={L.language}>
            <Text style={[st.btnT, { color: C.ink }]}>{(LANGS.find((l) => l.k === S.lang) || LANGS[0]).short}</Text>
          </Pressable>
        </View>

        <View style={st.pills}>
          {[[S.run || 1, L.streak], [S.hist.length, L.opened]].map(([n, l]) => (
            <View key={l} style={[st.pill, { backgroundColor: C.card, borderColor: C.line }]}>
              <Text style={[st.pillN, { color: C.ink }]}>{n}</Text>
              <Text style={[st.small, { color: C.soft }]}>{l}</Text>
            </View>
          ))}
        </View>

        {S.welcome && S.count === 0 && (
          <View style={[st.welcome, { backgroundColor: C.card, borderColor: C.line }]}>
            <Text style={[st.welcomeT, { color: C.ink }]}>{L.welcome(S.run || 1, S.bonus || 0, (S.bonus || 0) >= MAX_BONUS)}</Text>
          </View>
        )}

        <Pressable onPress={() => twist()} style={{ alignSelf: 'center', marginVertical: 8 }} accessibilityRole="button" accessibilityLabel={L.twist}>
          {T.hero === 'capsule'
            ? <CapsuleHero width={Math.min(width - 32, 360)} knob={knob} drop={drop} shake={shake} pop={pop} color={t ? (t.hot ? GOLD : CATS[t.cat].color) : null} skin={T.capsule} motion={T.motion} />
            : <Machine width={mW} knob={knob} drop={drop} shake={shake} pop={pop} hot={Math.min(hotLeft, 4)} color={t ? (t.hot ? GOLD : capColor(t.cat)) : null} skin={T.machine} />}
        </Pressable>

        <Animated.View style={[box, { opacity: cardIn, transform: [{ translateY: cardIn.interpolate({ inputRange: [0, 1], outputRange: [-60, 0] }) }, { scale: cardIn.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
          {!t ? (
            <View>
              <Text style={[st.topic, { color: C.soft }]}>{L.closed}</Text>
              <Text style={[st.hook, { color: C.ink }]}>{L.closedHint}</Text>
              <Pressable onPress={() => twist()} disabled={busy || left <= 0} style={[st.btn, st.red, left <= 0 && { opacity: 0.4 }]}><Text style={[st.btnT, { color: T.onPrimary }]}>{left <= 0 ? L.limit(limit) : L.twist}</Text></Pressable>
            </View>
          ) : (
            <View>
              <Pressable onPress={go} accessibilityRole="button" style={({ pressed }) => pressed && { opacity: 0.6 }}>
              <View style={[st.row, { gap: 8 }]}>
                {t.hot && <View style={[st.tag, tagStyle(GOLD, true)[0]]}><Text style={[st.tagT, tagStyle(GOLD, true)[1]]}>{t.origin === 'x' ? L.hotX : L.hot}</Text></View>}
                <View style={[st.tag, tagStyle(CATS[t.cat].color)[0]]}><Text style={[st.tagT, tagStyle(CATS[t.cat].color)[1]]}>{cat(t.cat)}</Text></View>
              </View>
              <Text style={[st.topic, { color: C.ink }]}>{nameOf(t)}</Text>
              <Text style={[st.hook, { color: C.ink }]}>{hookOf(t)}</Text>
              {t.likes > 0 && <Text style={[st.small, { color: C.soft }]}>♥ {t.likes >= 1000 ? (t.likes / 1000).toFixed(1) + 'k' : t.likes}{t.author ? ` · @${t.author}` : ''}</Text>}
              <Text style={[st.small, { color: C.soft, marginBottom: 14 }]}>{L.search}: {P.kw(withQ(t, P))}</Text>
              </Pressable>
              <Pressable onPress={go} style={[st.btn, st.black]}><Text style={[st.btnT, { color: T.onSecond }]}>{L.open(P.name)}</Text></Pressable>
              {/* A trend from X can also be seen where it started. */}
              {t.origin === 'x' && S.platform !== 'x' && (
                <>
                  <Text style={[st.small, { color: C.soft, marginTop: 4, marginBottom: 6, textAlign: 'center' }]}>{L.xNote}</Text>
                  <Pressable onPress={() => openIt(t, PLATFORMS.x)} style={btn}><Text style={[st.btnT, { color: C.ink }]}>{L.onX}</Text></Pressable>
                </>
              )}
              <View style={[st.row, { marginTop: 4 }]}>
                <Pressable onPress={() => toggleFav(t)} style={[btn, { flex: 1, marginTop: 0 }]} accessibilityRole="button">
                  <Text style={[st.btnT, { color: C.ink, fontSize: T.fs * 15 }]} {...(Platform.OS === 'web' ? {} : { numberOfLines: 1, adjustsFontSizeToFit: true })}>{isFav(t) ? L.saved : L.save}</Text>
                </Pressable>
                <Pressable onPress={() => setAskHide(idOf(t))} style={[btn, { flex: 1, marginTop: 0 }]} accessibilityRole="button">
                  <Text style={[st.btnT, { color: C.ink, fontSize: T.fs * 15 }]} {...(Platform.OS === 'web' ? {} : { numberOfLines: 1, adjustsFontSizeToFit: true })}>{L.hide}</Text>
                </Pressable>
                {Platform.OS !== 'web' && (
                  <Pressable onPress={shareIt} style={[btn, { marginTop: 0, width: 52, paddingHorizontal: 0 }]} accessibilityRole="button" accessibilityLabel={L.share}>
                    <Text style={[st.btnT, { color: C.ink, fontSize: T.fs * 20 }]}>↗</Text>
                  </Pressable>
                )}
              </View>
              {askHide === idOf(t) && (
                <View style={{ marginTop: 10 }}>
                  {(S.hidden || []).length >= MAX_HIDDEN ? (
                    <Text style={[st.small, { color: C.ink }]}>{L.hideFull(MAX_HIDDEN)}</Text>
                  ) : (
                    <>
                      <Text style={[st.small, { color: C.ink, marginBottom: 8 }]}>{L.hideAsk}</Text>
                      <View style={st.row}>
                        <Pressable onPress={() => hideIt(t)} style={[btn, { flex: 1, marginTop: 0, backgroundColor: C.ink }]} accessibilityRole="button">
                          <Text style={[st.btnT, { color: C.card, fontSize: T.fs * 15 }]}>{L.hideYes}</Text>
                        </Pressable>
                        <Pressable onPress={() => setAskHide(null)} style={[btn, { flex: 1, marginTop: 0 }]} accessibilityRole="button">
                          <Text style={[st.btnT, { color: C.ink, fontSize: T.fs * 15 }]}>{L.cancel}</Text>
                        </Pressable>
                      </View>
                    </>
                  )}
                </View>
              )}
              {undo && undo.id === idOf(t) && (
                <View style={[st.row, { marginTop: 10, alignItems: 'center', justifyContent: 'space-between' }]}>
                  <Text style={[st.small, { color: C.ink, flex: 1 }]}>{L.hiddenMsg}</Text>
                  <Pressable onPress={() => unhide(undo.id)} hitSlop={8} accessibilityRole="button">
                    <Text style={[st.small, { color: C.ink, fontWeight: '800', textDecorationLine: 'underline' }]}>{L.undo}</Text>
                  </Pressable>
                </View>
              )}
              <Pressable onPress={() => twist()} disabled={left <= 0 || busy} style={[st.btn, st.red, left <= 0 && { opacity: 0.4 }]}>
                <Text style={[st.btnT, { color: T.onPrimary }]}>{left <= 0 ? L.limit(limit) : L.again(left)}</Text>
              </Pressable>
              <Text style={[st.small, { color: C.soft, marginTop: 12 }]}>{left <= 0 ? '' : S.done ? L.tipAfter : L.tipBefore}</Text>
            </View>
          )}
          {!!msg && <Text style={[st.small, { color: C.ink, marginTop: 10, fontWeight: '700' }]}>{msg}</Text>}
          <EggFx type={fx?.type} p={fxP} color={fx?.color} line={C.line} title={L.rareTitle} sub={L.rareSub} fx={T.fx} />
        </Animated.View>

        {TEST_TOOLS && (
          <Pressable onPress={() => update({ count: 0 })} style={[btn, { marginTop: 14, borderStyle: 'dashed' }]} accessibilityRole="button">
            <Text style={[st.btnT, { color: C.ink }]}>{L.reset}</Text>
          </Pressable>
        )}

        {TEST_TOOLS && (
          <View style={{ marginTop: 14 }}>
            <Text style={[st.small, { color: C.soft, marginBottom: 6 }]}>TikTok link (test version)</Text>
            <View style={st.chips}>
              {[[false, 'App link'], [true, 'Web link']].map(([v, label]) => (
                <Pressable key={label} onPress={() => update({ ttWeb: v })} accessibilityRole="button"
                  style={[st.chip, { borderColor: C.line, backgroundColor: !!S.ttWeb === v ? C.ink : 'transparent' }]}>
                  <Text style={[st.chipT, { color: !!S.ttWeb === v ? C.bg : C.ink }]}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Gold capsules: only once there is one, folded like the duds until tapped. */}
        {(S.favs || []).length > 0 && (
          <View style={[box, st.strip, { marginTop: 26 }]}>
            <Pressable onPress={() => setShowGold(!showGold)} style={st.stripHead} accessibilityRole="button">
              <GoldCapsule size={24} />
              <Text style={[st.h3, { color: C.ink, flex: 1, marginBottom: 0 }]}>{L.favs}</Text>
              <Text style={[st.small, { color: C.soft, fontWeight: '700' }]}>{S.favs.length}/{MAX_GOLD} {showGold ? '▲' : '▼'}</Text>
            </Pressable>
            {showGold && (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.stripRow}>
                  {S.favs.map((f) => (
                    <Pressable key={f.id} onPress={() => openIt(f)} onLongPress={() => toggleFav(f)} style={st.egg} accessibilityRole="button" accessibilityLabel={nameOf(f)}>
                      <GoldCapsule size={40} />
                      <Text numberOfLines={1} style={[st.eggT, { color: C.ink }]}>{nameOf(f)}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <Text style={[st.small, { color: C.soft, fontSize: T.fs * 12 }]}>{L.favsHint}</Text>
              </>
            )}
          </View>
        )}

        {/* Duds: only once there is one, and folded until tapped. */}
        {(S.hidden || []).length > 0 && (
          <View style={[box, st.strip, { marginTop: (S.favs || []).length ? 12 : 26 }]}>
            <Pressable onPress={() => setShowBad(!showBad)} style={st.stripHead} accessibilityRole="button">
              <BadEgg size={24} color="#9aa0b5" line={C.line} />
              <Text style={[st.h3, { color: C.ink, flex: 1, marginBottom: 0 }]}>{L.hiddenTitle}</Text>
              <Text style={[st.small, { color: C.soft, fontWeight: '700' }]}>{S.hidden.length}/{MAX_HIDDEN} {showBad ? '▲' : '▼'}</Text>
            </Pressable>
            {showBad && (
              <>
                <Text style={[st.small, { color: C.soft, marginTop: 6 }]}>{L.hiddenHint}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.stripRow}>
                  {S.hidden.map((h) => (
                    <Pressable key={h.id} onPress={() => unhide(h.id)} style={st.egg} accessibilityRole="button" accessibilityLabel={nameOf(h)}>
                      <BadEgg size={40} color={h.hot ? GOLD : CATS[h.cat]?.color || '#999'} line={C.line} />
                      <Text numberOfLines={1} style={[st.eggT, { color: C.ink }]}>{nameOf(h)}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}
          </View>
        )}

        {S.hist.some((h) => h.d === today) && <Text style={[st.h3, { color: C.ink, marginTop: 26 }]}>{L.coll}</Text>}
        <View style={st.grid}>
          {S.hist.filter((h) => h.d === today).map((h, i) => (
            // Tap an opened capsule to search it again (older entries only saved the name).
            <Pressable key={h.d + i} onPress={() => openIt({ ...h, kwEn: h.kwEn || h.en })} style={[st.cap, { backgroundColor: C.card, borderColor: C.line }]} accessibilityRole="button">
              <View style={[st.dot, { borderColor: C.line, backgroundColor: h.hot ? GOLD : CATS[h.cat]?.color || '#999' }]} />
              <View style={{ flex: 1 }}>
                <Text style={[st.capT, { color: C.ink }]}>{nameOf(h)}</Text>
                <Text style={[st.small, { color: C.soft }]}>{h.d}</Text>
              </View>
              <Pressable onPress={() => toggleFav({ ...h, kwEn: h.kwEn || h.en })} hitSlop={10} accessibilityRole="button" accessibilityLabel={isFav(h) ? L.saved : L.save}>
                <Text style={{ fontSize: 22, color: isFav(h) ? '#f5b301' : C.soft }}>{isFav(h) ? '★' : '☆'}</Text>
              </Pressable>
            </Pressable>
          ))}
        </View>

        <Pressable onPress={() => setShowSettings(!showSettings)} style={[btn, { marginTop: 26 }]} accessibilityRole="button">
          <Text style={[st.btnT, { color: C.ink }]}>⚙ {L.settings} {showSettings ? '▲' : '▼'}</Text>
        </Pressable>
        {showSettings && (
        <View style={[box, { marginTop: 12 }]}>
          <Text style={[st.h3, { color: C.ink }]}>{L.theme}</Text>
          <View style={[st.chips, { marginBottom: 16 }]}>
            {THEME_KEYS.map((k) => (
              <Pressable key={k} onPress={() => { setThemeKey(k); update({ theme: k }); }} accessibilityRole="button"
                style={[st.chip, { borderColor: C.line, backgroundColor: themeKey === k ? C.ink : 'transparent' }]}>
                <Text style={[st.chipT, { color: themeKey === k ? C.bg : C.ink }]}>{THEMES[k].emoji} {THEMES[k].name[S.lang] || THEMES[k].name.en}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[st.h3, { color: C.ink }]}>{L.language}</Text>
          <View style={[st.chips, { marginBottom: 16 }]}>
            {LANGS.map((l) => (
              <Pressable key={l.k} onPress={() => update({ lang: l.k })}
                style={[st.chip, { borderColor: C.line, backgroundColor: S.lang === l.k ? C.ink : 'transparent' }]}>
                <Text style={[st.chipT, { color: S.lang === l.k ? C.bg : C.ink }]}>{l.name}</Text>
              </Pressable>
            ))}
          </View>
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
            {GROUPS.map((g) => {
              const off = groupOff(g);
              return (
                <Pressable key={g.k} onPress={() => toggleGroup(g)}
                  style={[st.chip, { borderColor: C.line, backgroundColor: off ? C.ink : 'transparent' }]}>
                  <Text style={[st.chipT, { color: off ? C.bg : C.ink, textDecorationLine: off ? 'line-through' : 'none' }]}>{g[S.lang] || g.en}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        )}

        <View style={st.footer}>
          <Pressable onPress={() => Linking.openURL(SITE + 'privacy.html')} accessibilityRole="link" hitSlop={8}>
            <Text style={[st.small, { color: C.soft, textDecorationLine: 'underline' }]}>{L.privacy}</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(SITE + 'support.html')} accessibilityRole="link" hitSlop={8}>
            <Text style={[st.small, { color: C.soft, textDecorationLine: 'underline' }]}>{L.support}</Text>
          </Pressable>
        </View>
      </ScrollView>
      {/* Drawn off-screen so it can be turned into the share picture. */}
      {t && (
        <View pointerEvents="none" style={st.offscreen} nativeID="share-card">
          <ShareCard ref={shareRef} item={t} L={L} catName={cat(t.cat)} catColor={CATS[t.cat]?.color || '#999'}
            name={nameOf(t)} hook={hookOf(t)} date={today} />
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><AppInner /></SafeAreaProvider>;
}

const makeStyles = (T) => {
  const bw = T.bw || 2;
  const H = T.heavy || '800';
  const f = (n) => Math.round(n * T.fs);
  const r = (n) => Math.round(n * T.radius);
  // A look's own font if it has one; otherwise the phone's font at the given weight.
  const F = (fam, w) => (fam ? { fontFamily: fam } : w ? { fontWeight: w } : {});
  const ff = T.ff || {};
  const shadow = T.boxShadow === 'soft'
    ? { shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 2 }
    : T.boxShadow === 'none' ? { shadowOpacity: 0 }
    : { shadowOffset: { width: T.shadow, height: T.shadow }, shadowOpacity: T.shadow ? 1 : 0, shadowRadius: 0 };
  const upper = T.upperButtons ? { textTransform: 'uppercase', letterSpacing: 0.5 } : {};
  const titleCase = T.titleCase === 'lower' ? { textTransform: 'lowercase' } : T.titleCase === 'upper' ? { textTransform: 'uppercase' } : {};
  return StyleSheet.create({
  kicker: { fontSize: f(12), marginBottom: 2, ...F(ff.mono || ff.med, '600'), letterSpacing: ff.mono ? 1 : 0 },
  eggs: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  strip: { paddingVertical: 14 },
  stripHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stripRow: { gap: 6, paddingVertical: 8 },
  egg: { width: 58, alignItems: 'center' },
  eggT: { fontSize: f(10), ...F(ff.med, '600'), width: 56, textAlign: 'center' },
  welcome: { marginTop: 12, borderWidth: bw, borderRadius: r(16), paddingVertical: 10, paddingHorizontal: 14, borderStyle: 'dashed' },
  welcomeT: { fontSize: f(15), ...F(ff.med, '700'), lineHeight: f(21) },
  offscreen: { position: 'absolute', left: -2000, top: 0 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 32 },
  wrap: { padding: 16, paddingBottom: 48, width: '100%', maxWidth: 560, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  h1: { fontSize: f(32 * (T.titleScale || 1)), ...F(ff.display, H), letterSpacing: T.titleSpacing, lineHeight: f(38 * (T.titleScale || 1)), ...titleCase },
  sub: { fontSize: f(16), marginTop: 4, ...F(ff.body) },
  langBtn: { minWidth: 48, paddingHorizontal: 12 },
  pills: { flexDirection: 'row', gap: 10, marginTop: 14 },
  pill: { borderWidth: bw, borderRadius: r(14), paddingVertical: 6, paddingHorizontal: 14, alignItems: 'center' },
  pillN: { fontSize: f(24), ...F(ff.bold, H), fontVariant: ['tabular-nums'] },
  small: { fontSize: f(13), ...F(ff.body) },
  box: { borderWidth: bw, borderRadius: r(22), padding: 20, ...shadow },
  tag: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 },
  tagT: { color: '#fff', ...F(ff.med, '700'), fontSize: f(14), ...upper },
  topic: { fontSize: f(34 * (T.titleScale || 1)), ...F(ff.display, H), letterSpacing: T.titleSpacing, marginTop: 10, marginBottom: 6, ...(T.titleCase === 'upper' ? titleCase : {}) },
  hook: { fontSize: f(17), lineHeight: f(24), marginBottom: 12, ...F(ff.body) },
  btn: { borderWidth: T.btnBw != null ? T.btnBw : bw, borderRadius: T.btnRadius != null ? T.btnRadius : r(14), minHeight: Math.round(48 * Math.max(T.fs, 1)), paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  btnT: { fontSize: f(16), ...F(ff.med, '700'), ...upper },
  red: { backgroundColor: T.primary, borderColor: T.primaryLine },
  black: { backgroundColor: T.second, borderColor: T.second },
  green: { backgroundColor: T.good, borderColor: T.goodLine },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  h3: { fontSize: f(17), ...F(ff.bold, H), marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: Math.max(bw, 1), borderRadius: 999, paddingHorizontal: 12, minHeight: 40, justifyContent: 'center' },
  chipT: { fontSize: f(14), ...F(ff.med, '600') },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  cap: { width: '48%', flexGrow: 1, borderWidth: Math.max(bw, 1), borderRadius: r(16), padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: Math.max(bw, 1) },
  capT: { fontSize: f(15), ...F(ff.med, '700') },
  });
};
