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
  'Bodoni-SemiBoldItalic': require('@expo-google-fonts/bodoni-moda/600SemiBold_Italic/BodoniModa_600SemiBold_Italic.ttf'),
  'Jost-Regular': require('@expo-google-fonts/jost/400Regular/Jost_400Regular.ttf'),
  'Jost-Medium': require('@expo-google-fonts/jost/500Medium/Jost_500Medium.ttf'),
  'Jost-SemiBold': require('@expo-google-fonts/jost/600SemiBold/Jost_600SemiBold.ttf'),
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
    fx: { spark: '#c9a46a', glyphs: ['✦', '·'], sparkSize: 18, rareBg: 'rgba(255,255,255,0.95)', rays: 24, ray: '#d8c3a5', rayW: 2, rayH: 80, rayOpacity: 0.8, ring: '#d8c3a5',
      bravo: { color: '#2b2522', size: 60, font: 'Fraunces-Italic', spacing: -0.5 }, sub: { color: '#8b7f76', size: 16, font: 'Inter-Regular' },
      badShell: '#fbf8f3', badLine: '#b8a998', badSw: 0.6 },
    machine: { body: '#efe6da', dark: '#e2d3bf', knob: '#c9a46a', glass: '#ffffff', face: '#fbf8f3', slot: '#cbb89c', line: '#6b5643', sw: 0.65, capBottom: '#fbf8f3', deco: 'flower', caps: ['#d8c3a5', '#f2b8a2', '#c9a46a', '#a8b89a', '#e6cfe0', '#b98d6a', '#f3e1b6'] },
    sprinkles: { glyphs: ['✦', '❀', '·'], colors: ['#c9a46a', '#d8c3a5', '#f2b8a2'] },
    hero: 'machine', capsule: { top: '#d8c3a5', bottom: '#fbf8f3', hot: '#c9a46a', gloss: true },
    ff: { display: 'Fraunces-Italic', body: 'Inter-Regular', med: 'Inter-Medium', bold: 'Inter-SemiBold' },
    titleCase: 'lower', titleSpacing: -0.3, bw: 1, boxShadow: 'soft', shadow: 0, radius: 1,
    tags: 'soft', hotTag: { bg: '#efe6da', fg: '#6b5643' },
    colors: { bg: '#f7f3ee', ink: '#2b2522', soft: '#8b7f76', card: '#ffffff', line: '#ece4da' },
    primary: '#2b2522', primaryLine: '#2b2522', second: '#2b2522', good: '#2b2522', goodLine: '#2b2522', onPrimary: '#fff',
  },
  astro: {
    name: { en: 'Mono', es: 'Mono', zh: '黑白星座' }, emoji: '🌙',
    fx: { spark: '#f2efe9', glyphs: ['✦', '✧', '·'], sparkSize: 16, rareBg: 'rgba(14,14,14,0.95)', rays: 36, ray: '#f2efe9', rayW: 1, rayH: 90, rayOpacity: 0.45, ring: '#f2efe9',
      bravo: { color: '#f2efe9', size: 68, font: 'Cormorant-Medium' }, sub: { color: '#9b978f', size: 14, font: 'SpaceMono-Regular' },
      badShell: '#2a2a2a', badLine: '#9b978f', badSw: 0.6 },
    machine: { body: '#161616', dark: '#000000', knob: '#c9a46a', glass: '#262626', face: '#0e0e0e', slot: '#f2efe9', line: '#f2efe9', sw: 0.55, capBottom: '#2a2a2a', deco: 'stars', caps: ['#e9e4da', '#c9a46a', '#5b4b8a', '#9b978f', '#2f3b6b', '#f2efe9'] },
    sprinkles: { glyphs: ['✦', '·', '☾', '✧'], colors: ['#f2efe9', '#c9a46a', '#9b978f'] },
    hero: 'machine', capsule: { top: '#e9e4da', bottom: '#2a2a2a', hot: '#c9a46a', gloss: true },
    ff: { display: 'Cormorant-Medium', body: 'SpaceMono-Regular', med: 'SpaceMono-Regular', bold: 'SpaceMono-Bold' },
    titleSpacing: 0, titleScale: 1.15, bw: 1, boxShadow: 'none', shadow: 0, radius: 1,
    tags: 'outline', hotTag: { bg: 'transparent', fg: '#f2efe9' }, isDark: true,
    colors: { bg: '#0e0e0e', ink: '#f2efe9', soft: '#9b978f', card: '#161616', line: '#2c2c2c' },
    primary: '#f2efe9', primaryLine: '#f2efe9', second: '#f2efe9', good: '#f2efe9', goodLine: '#f2efe9', onPrimary: '#0e0e0e', onSecond: '#0e0e0e',
  },
  mocha: {
    name: { en: 'Mocha', es: 'Moca', zh: '摩卡' }, emoji: '☕',
    fx: { spark: '#c9a46a', glyphs: ['✦', '·'], sparkSize: 18, rareBg: 'rgba(250,244,238,0.95)', rays: 24, ray: '#c9a46a', rayW: 2, rayH: 80, rayOpacity: 0.7, ring: '#a66f52',
      bravo: { color: '#3b2419', size: 62, font: 'DMSerif-Regular' }, sub: { color: '#8a6a58', size: 16, font: 'Outfit-Regular' },
      badShell: '#faf4ee', badLine: '#8a6a58', badSw: 0.6 },
    machine: { body: '#7a4a33', dark: '#5e3624', knob: '#e8c9a6', glass: '#faf4ee', face: '#faf4ee', slot: '#3b2419', line: '#3b2419', sw: 0.7, capBottom: '#faf4ee', deco: 'coffee', caps: ['#a66f52', '#e6cdb8', '#c9a46a', '#d98b5f', '#8a9a6b', '#6b3e27', '#f0b9a0'] },
    sprinkles: { glyphs: ['✦', '·', '❦'], colors: ['#a66f52', '#c9a46a', '#d98b5f'] },
    hero: 'machine', capsule: { top: '#a66f52', bottom: '#faf4ee', hot: '#c9a46a', gloss: true },
    ff: { display: 'DMSerif-Regular', body: 'Outfit-Regular', med: 'Outfit-Medium', bold: 'Outfit-SemiBold' },
    titleSpacing: -0.3, bw: 1, boxShadow: 'soft', shadow: 0, radius: 1,
    tags: 'soft', hotTag: { bg: '#e6cdb8', fg: '#6b3e27' },
    colors: { bg: '#efe2d6', ink: '#3b2419', soft: '#8a6a58', card: '#faf4ee', line: '#e2cfbf' },
    primary: '#7a4a33', primaryLine: '#7a4a33', second: '#7a4a33', good: '#7a4a33', goodLine: '#7a4a33', onPrimary: '#fff',
  },
  editorial: {
    name: { en: 'Editorial', es: 'Revista', zh: '杂志风' }, emoji: '📰',
    fx: { spark: '#d81f3a', glyphs: ['✦', '·'], sparkSize: 16, rareBg: 'rgba(255,255,255,0.96)', rays: 36, ray: '#111111', rayW: 1, rayH: 90, rayOpacity: 0.25, ring: '#d81f3a',
      bravo: { color: '#d81f3a', size: 66, font: 'Bodoni-SemiBoldItalic' }, sub: { color: '#111111', size: 15, font: 'Jost-Regular' },
      badShell: '#f6f6f6', badLine: '#777777', badSw: 0.6 },
    machine: { body: '#ffffff', dark: '#d81f3a', knob: '#d81f3a', glass: '#ffffff', face: '#ffffff', slot: '#111111', line: '#111111', sw: 0.6, capBottom: '#ffffff', deco: 'stamp', caps: ['#d81f3a', '#111111', '#f5c518', '#1d4ed8', '#e2e2e2', '#d81f3a'] },
    sprinkles: { glyphs: ['✱', '●', '■', '★'], colors: ['#d81f3a', '#111111', '#f5c518', '#1d4ed8'] },
    hero: 'machine', capsule: { top: '#d81f3a', bottom: '#f6f6f6', hot: '#111111', gloss: true },
    ff: { display: 'Bodoni-SemiBoldItalic', body: 'Jost-Regular', med: 'Jost-Medium', bold: 'Jost-SemiBold', mono: 'Jost-Medium' },
    kicker: { en: 'THE CURIOSITY ISSUE · NO. 12', es: 'LA EDICIÓN CURIOSA · N.º 12', zh: 'THE CURIOSITY ISSUE · NO. 12' }, kickerColor: '#d81f3a',
    titleSpacing: -0.5, titleScale: 1.05, bw: 1, boxShadow: 'none', shadow: 0, radius: 0.2, btnRadius: 2,
    tags: 'solid', hotTag: { bg: '#111111', fg: '#ffffff' }, catTag: { bg: '#f3f3f3', fg: '#111111' },
    colors: { bg: '#ffffff', ink: '#111111', soft: '#777777', card: '#ffffff', line: '#e2e2e2' },
    primary: '#d81f3a', primaryLine: '#d81f3a', second: '#d81f3a', good: '#d81f3a', goodLine: '#d81f3a', onPrimary: '#fff',
  },

  // ---- For boys ----
  minimal: {
    name: { en: 'Minimal', es: 'Minimal', zh: '简约' }, emoji: '⚪️',
    fx: { spark: '#0071e3', glyphs: ['●'], sparkSize: 8, rareBg: 'rgba(255,255,255,0.96)', rays: 0, ring: '#0071e3',
      bravo: { color: '#1d1d1f', size: 56, weight: '700', spacing: -1.5 }, sub: { color: '#6e6e73', size: 16, weight: '500' },
      badShell: '#f5f5f7', badLine: '#86868b', badSw: 0.6 },
    machine: { body: '#e3e4e8', dark: '#c7c8cc', knob: '#0071e3', glass: '#ffffff', face: '#f5f5f7', slot: '#1d1d1f', line: '#6e6e73', sw: 0.5, capBottom: '#ffffff', deco: 'stripe', caps: ['#0a84ff', '#30d158', '#ff9f0a', '#ff453a', '#bf5af2', '#ffd60a', '#1d1d1f'] },
    sprinkles: { glyphs: ['●'], colors: ['#0a84ff', '#30d158', '#ff9f0a', '#ff453a', '#bf5af2'] },
    hero: 'machine', capsule: { top: '#1d1d1f', bottom: '#f5f5f7', hot: '#ff9f0a', gloss: true },
    ff: {}, // the phone's own font (San Francisco), like Apple's apps
    kicker: { en: 'Today', es: 'Hoy', zh: '今天' }, titleSpacing: -0.8,
    bw: 0, boxShadow: 'none', shadow: 0, radius: 1, btnRadius: 999, btnBw: 0, btn2: { bg: '#e8e8ed' },
    tags: 'text', hotTag: { bg: 'transparent', fg: '#bf4800' },
    colors: { bg: '#f5f5f7', ink: '#1d1d1f', soft: '#6e6e73', card: '#ffffff', line: '#e8e8ed' },
    primary: '#0071e3', primaryLine: '#0071e3', second: '#0071e3', good: '#0071e3', goodLine: '#0071e3', onPrimary: '#fff',
  },
  outdoor: {
    name: { en: 'Outdoor', es: 'Montaña', zh: '户外' }, emoji: '⛰️',
    fx: { spark: '#C9A66B', glyphs: ['▲', '·'], sparkSize: 14, rareBg: 'rgba(43,47,44,0.96)', rays: 36, ray: '#C9A66B', rayW: 1, rayH: 90, rayOpacity: 0.45, ring: '#C9A66B',
      bravo: { color: '#C9A66B', size: 64, font: 'Barlow-Bold', upper: true, spacing: 1 }, sub: { color: '#B3AA92', size: 15, font: 'Inter-Regular' },
      badShell: '#3d433e', badLine: '#a3aa9f', badSw: 0.6 },
    machine: { body: '#4a514b', dark: '#363b37', knob: '#C9A66B', glass: '#3d433e', face: '#2b2f2c', slot: '#1c201d', line: '#C9A66B', sw: 0.6, capBottom: '#e8e4d6', deco: 'rivets', goldTop: '#B8923A', goldBottom: '#E3D3A0', caps: ['#7B2D35', '#BFA57A', '#7F8B68', '#8E3B3B', '#E6DFCC', '#7B2D35', '#587182', '#BFA57A', '#9A9F90', '#8E3B3B'] },
    machineScale: 0.8,
    sprinkles: { glyphs: ['▲', '✕', '·'], colors: ['#C9A66B', '#a3aa9f', '#D95D39'] },
    hero: 'machine', capsule: { top: '#7d8b6a', bottom: '#3d433e', hot: '#C9A66B', gloss: false },
    ff: { display: 'Barlow-Bold', body: 'Inter-Regular', med: 'Barlow-SemiBold', bold: 'Barlow-Bold', mono: 'PlexMono-Regular' },
    titleCase: 'upper', titleSpacing: 0.2, titleScale: 1.15, kickerColor: '#C9A66B', kicker: { en: 'ALT 2,341M · N 47°36′', es: 'ALT 2.341M · N 47°36′', zh: 'ALT 2,341M · N 47°36′' },
    bw: 1, boxShadow: 'none', shadow: 0, radius: 0.65, btnRadius: 8, upperButtons: true,
    tags: 'solid', hotTag: { bg: '#C9A66B', fg: '#251B0A' }, pattern: 'contour', isDark: true,
    colors: { bg: '#2b2f2c', ink: '#F0E4C8', soft: '#B3AA92', card: '#363b37', line: '#4a514b' },
    primary: '#C9A66B', primaryLine: '#C9A66B', second: '#C9A66B', good: '#C9A66B', goodLine: '#C9A66B', onPrimary: '#251B0A', onSecond: '#251B0A',
  },
  navy: {
    name: { en: 'Private', es: 'Privado', zh: '私行' }, emoji: '🏛️',
    fx: { spark: '#C9A86A', glyphs: ['✦', '·'], sparkSize: 16, rareBg: 'rgba(13,27,51,0.96)', rays: 24, ray: '#C9A86A', rayW: 1, rayH: 80, rayOpacity: 0.35, ring: '#C9A86A',
      bravo: { color: '#F1E9D6', size: 68, font: 'Cormorant-Medium' }, sub: { color: '#9DB0CC', size: 15, font: 'Jost-Regular' },
      badShell: '#16294A', badLine: '#9DB0CC', badSw: 0.6 },
    machine: { body: '#16294A', dark: '#0F1F3A', knob: '#C9A86A', glass: '#122342', face: '#0B1730', slot: '#060D1C', line: '#C9A86A', sw: 0.5, capBottom: '#EFE6CF', deco: 'monogram', goldTop: '#C9A86A', goldBottom: '#F1E6C6', caps: ['#2A4A82', '#E8DFC8', '#16294A', '#6B2737', '#7C93B8', '#E8DFC8', '#C9A86A', '#3A5E9A'] },
    machineScale: 0.78,
    sprinkles: { glyphs: ['✦', '·'], colors: ['#C9A86A', '#7C93B8', '#C9A86A'] },
    hero: 'machine', capsule: { top: '#2A4A82', bottom: '#EFE6CF', hot: '#C9A86A', gloss: true },
    ff: { display: 'Cormorant-Medium', body: 'Jost-Regular', med: 'Jost-Medium', bold: 'Jost-SemiBold', mono: 'Jost-Medium' },
    kicker: { en: 'EST. 2026 · PRIVATE', es: 'DESDE 2026 · PRIVADO', zh: 'EST. 2026 · PRIVATE' }, kickerColor: '#C9A86A',
    titleSpacing: -0.2, titleScale: 1.2, bw: 1, boxShadow: 'none', shadow: 0, radius: 0.15, btnRadius: 2, upperButtons: true,
    tags: 'solid', hotTag: { bg: '#C9A86A', fg: '#0D1B33' }, catTag: { bg: '#16294A', fg: '#B8C7DD' }, isDark: true,
    colors: { bg: '#0D1B33', ink: '#F1E9D6', soft: '#9DB0CC', card: '#122342', line: '#C9A86A55' },
    primary: '#C9A86A', primaryLine: '#C9A86A', second: '#C9A86A', good: '#C9A86A', goodLine: '#C9A86A', onPrimary: '#0D1B33', onSecond: '#0D1B33',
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

// Pink looks: Ballet, Butter, Sky, Plum.
const pinkLook = (emoji, n, zh, p) => ({
  name: { en: n, es: n, zh }, emoji,
  fx: { spark: p.pri, glyphs: ['✦', '·'], sparkSize: 18, rareBg: 'rgba(255,252,250,0.95)', rays: 24, ray: p.caps[1], rayW: 2, rayH: 80, rayOpacity: 0.8, ring: p.pri,
    bravo: { color: p.ink, size: 60, font: 'Playfair-MediumItalic' }, sub: { color: p.soft, size: 16, font: 'DMSans-Regular' },
    badShell: '#ffffff', badLine: p.soft, badSw: 0.6 },
  machine: { body: p.body, dark: p.dark, knob: '#ffffff', glass: '#ffffff', face: '#ffffff', slot: p.line, line: p.line, sw: 0.55, capBottom: '#ffffff', deco: p.deco || 'ribbon', caps: p.caps },
  sprinkles: { glyphs: ['✦', '·', '✧'], colors: [p.pri, p.caps[1], p.body] },
  hero: 'machine', capsule: { top: p.body, bottom: '#ffffff', hot: p.pri, gloss: true },
  ff: { display: 'Playfair-MediumItalic', body: 'DMSans-Regular', med: 'DMSans-Medium', bold: 'DMSans-Bold' },
  titleSpacing: -0.3, bw: 1, boxShadow: 'soft', shadow: 0, radius: 1.1, decor: null,
  tags: 'soft', hotTag: { bg: p.pri, fg: p.onPri }, catTag: { bg: p.tagBg, fg: p.tagFg },
  colors: { bg: p.bg, ink: p.ink, soft: p.soft, card: '#ffffff', line: p.lineC },
  primary: p.pri, primaryLine: p.pri, second: p.pri, good: p.pri, goodLine: p.pri, onPrimary: p.onPri,
});
const PINKS = {
  ballet: pinkLook('🩰', 'Ballet', '芭蕾粉', { bg: '#FBEFF0', ink: '#4D2433', soft: '#A07C88', lineC: '#F3D9DD', body: '#F4C2C9', dark: '#C9456F', line: '#8A2C4A', pri: '#C9456F', deco: 'ribbon', onPri: '#ffffff', caps: ['#F4C2C9', '#BCD6F0', '#D9C9EE', '#ffffff', '#C9456F', '#CFE3F5', '#FBDDE3', '#EBC4DD', '#F8E6C8', '#C9B6E4', '#A9C8EA'], tagBg: '#F4C2C9', tagFg: '#8A2C4A' }),
  butter: pinkLook('🧈', 'Butter', '黄油', { bg: '#FFF9E3', ink: '#4A2C23', soft: '#9A7A6C', lineC: '#F1E6BE', body: '#F8E49A', dark: '#F4B6C4', line: '#6B4034', pri: '#F4B6C4', deco: 'gingham', onPri: '#4A2C23', caps: ['#F8E49A', '#F4B6C4', '#6B4034', '#ffffff', '#F8CDD6'], tagBg: '#F8E49A', tagFg: '#4A2C23' }),
  sky: pinkLook('🩵', 'Sky', '粉蓝', { bg: '#F2F7FC', ink: '#2B3C55', soft: '#7488A3', lineC: '#D9E5F2', body: '#A9C8EA', dark: '#6F9BCB', line: '#2B3C55', pri: '#6F9BCB', deco: 'clouds', onPri: '#ffffff', caps: ['#A9C8EA', '#F6C9D3', '#ffffff', '#6F9BCB', '#E9A9BA'], tagBg: '#F6C9D3', tagFg: '#6A2B3C' }),
  plum: pinkLook('🍇', 'Plum', '李子', { bg: '#F8EDEF', ink: '#3F1A35', soft: '#94677F', lineC: '#EBD3D8', body: '#D9A0A8', dark: '#4B1F3F', line: '#4B1F3F', pri: '#4B1F3F', deco: 'tulips', onPri: '#F8E3E8', caps: ['#4B1F3F', '#D9A0A8', '#F2D3D8', '#8C3A5C', '#ffffff'], tagBg: '#F2D3D8', tagFg: '#4B1F3F' }),
};
Object.assign(THEMES, PINKS);
export const THEME_KEYS = Object.keys(THEMES);

// Looks that were renamed or retired map to their closest current one.
const OLD = { candy: 'ballet', glow: 'ballet', coquette: 'ballet', cq1: 'ballet', cherry: 'ballet', arcade: 'outdoor', calm: 'mocha' };

export function themeFor(key, dark) {
  const k = THEMES[key] ? key : OLD[key] || 'sunny';
  const T = { ...BASE, ...THEMES[k] };
  const C = k === 'sunny' && dark ? T.dark : T.colors;
  const isDark = k === 'sunny' ? dark : !!T.isDark;
  return { ...T, key: k, C, isDark };
}
