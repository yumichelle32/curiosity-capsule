// Looks the player can pick in Settings.
// Each look sets colors, fonts, borders, roundness, how tags and buttons are drawn,
// and what sits in the middle of the screen: the cartoon gacha machine (Sunny, Large text)
// or one big floating capsule (the newer, calmer looks).
// "sunny" is the original look, is the default, and follows the phone's dark mode.

// Font files are bundled with the app and loaded once at start (see FONT_FILES below).
// A look with no font names uses the phone's own font (San Francisco on iPhone).
export const FONT_FILES = {
  'Fraunces-Italic': require('@expo-google-fonts/fraunces/400Regular_Italic/Fraunces_400Regular_Italic.ttf'),
  'Inter-Regular': require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
  'Inter-Medium': require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
  'Inter-SemiBold': require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
  'Playfair-MediumItalic': require('@expo-google-fonts/playfair-display/500Medium_Italic/PlayfairDisplay_500Medium_Italic.ttf'),
  'DMSans-Regular': require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
  'DMSans-Medium': require('@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf'),
  'DMSans-Bold': require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
  'Cormorant-Medium': require('@expo-google-fonts/cormorant-garamond/500Medium/CormorantGaramond_500Medium.ttf'),
  'SpaceMono-Regular': require('@expo-google-fonts/space-mono/400Regular/SpaceMono_400Regular.ttf'),
  'SpaceMono-Bold': require('@expo-google-fonts/space-mono/700Bold/SpaceMono_700Bold.ttf'),
  'DMSerif-Regular': require('@expo-google-fonts/dm-serif-display/400Regular/DMSerifDisplay_400Regular.ttf'),
  'Outfit-Regular': require('@expo-google-fonts/outfit/400Regular/Outfit_400Regular.ttf'),
  'Outfit-Medium': require('@expo-google-fonts/outfit/500Medium/Outfit_500Medium.ttf'),
  'Outfit-SemiBold': require('@expo-google-fonts/outfit/600SemiBold/Outfit_600SemiBold.ttf'),
  'Barlow-Bold': require('@expo-google-fonts/barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf'),
  'Barlow-SemiBold': require('@expo-google-fonts/barlow-condensed/600SemiBold/BarlowCondensed_600SemiBold.ttf'),
  'PlexMono-Regular': require('@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf'),
};

const SUNNY_LIGHT = { bg: '#ffd23f', ink: '#1b1f3b', soft: '#5a4a12', card: '#fffaf0', line: '#1b1f3b' };
const SUNNY_DARK = { bg: '#141a33', ink: '#f4f1e6', soft: '#b9bdd6', card: '#1f2747', line: '#3a4470' };

// Defaults every look starts from (the original Sunny style).
const BASE = {
  fs: 1, radius: 1, shadow: 5, motion: true, hero: 'machine',
  ff: {}, // display (titles), body, med (buttons), bold (numbers), mono (small top line)
  titleCase: null, kicker: null, titleSpacing: -0.5,
  bw: 2, boxShadow: 'hard', btnRadius: null, btnBw: null, btn2: null,
  tags: 'solid', hotTag: null,
  onSecond: '#fff', pattern: null, decor: null,
};

export const THEMES = {
  sunny: {
    name: { en: 'Sunny', es: 'Soleado', zh: '阳光' }, emoji: '☀️',
    machine: { body: '#e8322b', dark: '#b9221d', knob: '#ffd23f', glass: '#eaf6ff', face: '#fffaf0', slot: '#2a3060', line: '#1b1f3b' },
    colors: SUNNY_LIGHT, dark: SUNNY_DARK,
    primary: '#e8322b', primaryLine: '#b9221d', second: '#111', good: '#16a36a', goodLine: '#0e7a4e', onPrimary: '#fff',
  },

  // ---- For girls ----
  clean: {
    name: { en: 'Clean Girl', es: 'Clean Girl', zh: '奶咖白' }, emoji: '🤍',
    hero: 'capsule', capsule: { top: '#d8c3a5', bottom: '#fbf8f3', hot: '#c9a46a', gloss: true },
    ff: { display: 'Fraunces-Italic', body: 'Inter-Regular', med: 'Inter-Medium', bold: 'Inter-SemiBold' },
    titleCase: 'lower', titleSpacing: -0.3, bw: 1, boxShadow: 'soft', shadow: 0, radius: 1,
    tags: 'soft', hotTag: { bg: '#efe6da', fg: '#6b5643' },
    colors: { bg: '#f7f3ee', ink: '#2b2522', soft: '#8b7f76', card: '#ffffff', line: '#ece4da' },
    primary: '#2b2522', primaryLine: '#2b2522', second: '#2b2522', good: '#2b2522', goodLine: '#2b2522', onPrimary: '#fff',
  },
  coquette: {
    name: { en: 'Coquette', es: 'Coquette', zh: '芭蕾粉' }, emoji: '🎀',
    hero: 'capsule', capsule: { top: '#f2a7b5', bottom: '#fffafa', hot: '#e0577c', gloss: true },
    ff: { display: 'Playfair-MediumItalic', body: 'DMSans-Regular', med: 'DMSans-Medium', bold: 'DMSans-Bold' },
    titleSpacing: -0.3, bw: 1, boxShadow: 'soft', shadow: 0, radius: 1.1, decor: '🎀',
    tags: 'soft', hotTag: { bg: '#f8d6dc', fg: '#8c2638' },
    colors: { bg: '#fbe9ec', ink: '#5a1f2b', soft: '#a06a74', card: '#fffafa', line: '#f3cfd6' },
    primary: '#8c2638', primaryLine: '#8c2638', second: '#8c2638', good: '#8c2638', goodLine: '#8c2638', onPrimary: '#fff',
  },
  astro: {
    name: { en: 'Mono', es: 'Mono', zh: '黑白星座' }, emoji: '🌙',
    hero: 'capsule', capsule: { top: '#e9e4da', bottom: '#2a2a2a', hot: '#c9a46a', gloss: true },
    ff: { display: 'Cormorant-Medium', body: 'SpaceMono-Regular', med: 'SpaceMono-Regular', bold: 'SpaceMono-Bold' },
    titleSpacing: 0, titleScale: 1.15, bw: 1, boxShadow: 'none', shadow: 0, radius: 1,
    tags: 'outline', hotTag: { bg: 'transparent', fg: '#f2efe9' }, isDark: true,
    colors: { bg: '#0e0e0e', ink: '#f2efe9', soft: '#9b978f', card: '#161616', line: '#2c2c2c' },
    primary: '#f2efe9', primaryLine: '#f2efe9', second: '#f2efe9', good: '#f2efe9', goodLine: '#f2efe9', onPrimary: '#0e0e0e', onSecond: '#0e0e0e',
  },
  mocha: {
    name: { en: 'Mocha', es: 'Moca', zh: '摩卡' }, emoji: '☕',
    hero: 'capsule', capsule: { top: '#a66f52', bottom: '#faf4ee', hot: '#c9a46a', gloss: true },
    ff: { display: 'DMSerif-Regular', body: 'Outfit-Regular', med: 'Outfit-Medium', bold: 'Outfit-SemiBold' },
    titleSpacing: -0.3, bw: 1, boxShadow: 'soft', shadow: 0, radius: 1,
    tags: 'soft', hotTag: { bg: '#e6cdb8', fg: '#6b3e27' },
    colors: { bg: '#efe2d6', ink: '#3b2419', soft: '#8a6a58', card: '#faf4ee', line: '#e2cfbf' },
    primary: '#7a4a33', primaryLine: '#7a4a33', second: '#7a4a33', good: '#7a4a33', goodLine: '#7a4a33', onPrimary: '#fff',
  },

  // ---- For boys ----
  minimal: {
    name: { en: 'Minimal', es: 'Minimal', zh: '简约' }, emoji: '⚪️',
    hero: 'capsule', capsule: { top: '#1d1d1f', bottom: '#f5f5f7', hot: '#ff9f0a', gloss: true },
    ff: {}, // the phone's own font (San Francisco), like Apple's apps
    kicker: { en: 'Today', es: 'Hoy', zh: '今天' }, titleSpacing: -0.8,
    bw: 0, boxShadow: 'none', shadow: 0, radius: 1, btnRadius: 999, btnBw: 0, btn2: { bg: '#e8e8ed' },
    tags: 'text', hotTag: { bg: 'transparent', fg: '#bf4800' },
    colors: { bg: '#f5f5f7', ink: '#1d1d1f', soft: '#6e6e73', card: '#ffffff', line: '#e8e8ed' },
    primary: '#0071e3', primaryLine: '#0071e3', second: '#0071e3', good: '#0071e3', goodLine: '#0071e3', onPrimary: '#fff',
  },
  outdoor: {
    name: { en: 'Outdoor', es: 'Montaña', zh: '户外' }, emoji: '⛰️',
    hero: 'capsule', capsule: { top: '#7d8b6a', bottom: '#3d433e', hot: '#c8f169', gloss: false },
    ff: { display: 'Barlow-Bold', body: 'Inter-Regular', med: 'Barlow-SemiBold', bold: 'Barlow-Bold', mono: 'PlexMono-Regular' },
    titleCase: 'upper', titleSpacing: 0.2, titleScale: 1.15, kickerColor: '#c8f169', kicker: { en: 'ALT 2,341M · N 47°36′', es: 'ALT 2.341M · N 47°36′', zh: 'ALT 2,341M · N 47°36′' },
    bw: 1, boxShadow: 'none', shadow: 0, radius: 0.65, btnRadius: 8, upperButtons: true,
    tags: 'solid', hotTag: { bg: '#c8f169', fg: '#1c201d' }, pattern: 'contour', isDark: true,
    colors: { bg: '#2b2f2c', ink: '#eef0ea', soft: '#a3aa9f', card: '#363b37', line: '#4a514b' },
    primary: '#c8f169', primaryLine: '#c8f169', second: '#c8f169', good: '#c8f169', goodLine: '#c8f169', onPrimary: '#1c201d', onSecond: '#1c201d',
  },

  // ---- Easy to read ----
  large: {
    name: { en: 'Large text', es: 'Letra grande', zh: '大字' }, emoji: '🔎',
    machine: { body: '#b3001b', dark: '#7a0012', knob: '#ffd23f', glass: '#ffffff', face: '#ffffff', slot: '#000000', line: '#000000' },
    fs: 1.3, radius: 0.8, shadow: 0, motion: false,
    colors: { bg: '#ffffff', ink: '#000000', soft: '#2b2b2b', card: '#ffffff', line: '#000000' },
    primary: '#b3001b', primaryLine: '#000000', second: '#000000', good: '#006b3c', goodLine: '#000000', onPrimary: '#fff',
  },
};
export const THEME_KEYS = Object.keys(THEMES);

// Looks that were renamed or retired map to their closest current one.
const OLD = { candy: 'coquette', glow: 'coquette', arcade: 'outdoor', calm: 'mocha' };

export function themeFor(key, dark) {
  const k = THEMES[key] ? key : OLD[key] || 'sunny';
  const T = { ...BASE, ...THEMES[k] };
  const C = k === 'sunny' && dark ? T.dark : T.colors;
  const isDark = k === 'sunny' ? dark : !!T.isDark;
  return { ...T, key: k, C, isDark };
}
