// Looks the player can pick in Settings. Each one sets colors, text size, roundness and
// whether things bounce around. "sunny" is the original look and follows the phone's dark mode.
const SUNNY_LIGHT = { bg: '#ffd23f', ink: '#1b1f3b', soft: '#5a4a12', card: '#fffaf0', line: '#1b1f3b' };
const SUNNY_DARK = { bg: '#141a33', ink: '#f4f1e6', soft: '#b9bdd6', card: '#1f2747', line: '#3a4470' };

export const THEMES = {
  sunny: {
    name: { en: 'Sunny', es: 'Soleado', zh: '阳光' }, emoji: '☀️',
    machine: { body: '#e8322b', dark: '#b9221d', knob: '#ffd23f', glass: '#eaf6ff', face: '#fffaf0', slot: '#2a3060', line: '#1b1f3b' },
    fs: 1, radius: 1, shadow: 5, motion: true,
    colors: SUNNY_LIGHT, dark: SUNNY_DARK,
    primary: '#e8322b', primaryLine: '#b9221d', second: '#111', good: '#16a36a', goodLine: '#0e7a4e', onPrimary: '#fff',
  },
  glow: {
    name: { en: 'Glow', es: 'Brillo', zh: '柔光' }, emoji: '🌸',
    machine: { body: '#f6cfd8', dark: '#eeb7c5', knob: '#ffffff', glass: '#ffffff', face: '#ffffff', slot: '#e3a3b4', line: '#dc9aac', sw: 0.45,
      caps: ['#f6b7c6', '#cdbbe8', '#bfdccf', '#ffd8b0', '#b3d4ec', '#f4c7de', '#eadbb0'] },
    fs: 1, radius: 1.3, shadow: 0, motion: true, bw: 1, heavy: '600', soft: true, softTags: true,
    colors: { bg: '#fcf3f0', ink: '#3b2b31', soft: '#9b8189', card: '#ffffff', line: '#f1dde2' },
    primary: '#e0577c', primaryLine: '#e0577c', second: '#3b2b31', good: '#86b3a1', goodLine: '#86b3a1', onPrimary: '#fff',
  },
  arcade: {
    name: { en: 'Arcade', es: 'Arcade', zh: '街机' }, emoji: '🕹️',
    machine: { body: '#2b2f6b', dark: '#1c1f4a', knob: '#ff2e63', glass: '#7fe9ff', face: '#0d0f24', slot: '#00e5ff', line: '#00e5ff' },
    fs: 1, radius: 0.7, shadow: 5, motion: true,
    colors: { bg: '#0d0f24', ink: '#e8ecff', soft: '#9aa6e0', card: '#1a1f45', line: '#00e5ff' },
    primary: '#ff2e63', primaryLine: '#ff8fab', second: '#6c4cff', good: '#00d68f', goodLine: '#7affd0', onPrimary: '#fff',
  },
  calm: {
    name: { en: 'Calm', es: 'Tranquilo', zh: '轻松' }, emoji: '🌿',
    machine: { body: '#2f5d50', dark: '#22463c', knob: '#e9b44c', glass: '#f4f7ef', face: '#fffdf6', slot: '#22463c', line: '#2c3a33' },
    fs: 1.05, radius: 1, shadow: 3, motion: true,
    colors: { bg: '#f3ead8', ink: '#2c3a33', soft: '#5f6b60', card: '#fffdf6', line: '#3f5a4a' },
    primary: '#c8553d', primaryLine: '#8f3a28', second: '#2f5d50', good: '#3f7d5a', goodLine: '#2b5a40', onPrimary: '#fff',
  },
  large: {
    name: { en: 'Large text', es: 'Letra grande', zh: '大字' }, emoji: '🔎',
    machine: { body: '#b3001b', dark: '#7a0012', knob: '#ffd23f', glass: '#ffffff', face: '#ffffff', slot: '#000000', line: '#000000' },
    fs: 1.3, radius: 0.8, shadow: 0, motion: false,
    colors: { bg: '#ffffff', ink: '#000000', soft: '#2b2b2b', card: '#ffffff', line: '#000000' },
    primary: '#b3001b', primaryLine: '#000000', second: '#000000', good: '#006b3c', goodLine: '#000000', onPrimary: '#fff',
  },
};
export const THEME_KEYS = Object.keys(THEMES);

export function themeFor(key, dark) {
  if (key === 'candy') key = 'glow'; // old name
  const T = THEMES[key] || THEMES.sunny;
  const C = T === THEMES.sunny && dark ? T.dark : T.colors;
  const isDark = T === THEMES.sunny ? dark : key === 'arcade';
  return { ...T, key: THEMES[key] ? key : 'sunny', C, isDark };
}
