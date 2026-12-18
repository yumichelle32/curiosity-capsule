// Looks the player can pick in Settings. Each one sets colors, text size, roundness and
// whether things bounce around. "sunny" is the original look and follows the phone's dark mode.
const SUNNY_LIGHT = { bg: '#ffd23f', ink: '#1b1f3b', soft: '#5a4a12', card: '#fffaf0', line: '#1b1f3b' };
const SUNNY_DARK = { bg: '#141a33', ink: '#f4f1e6', soft: '#b9bdd6', card: '#1f2747', line: '#3a4470' };

export const THEMES = {
  sunny: {
    name: { en: 'Sunny', es: 'Soleado', zh: '阳光' }, emoji: '☀️',
    fs: 1, radius: 1, shadow: 5, motion: true,
    colors: SUNNY_LIGHT, dark: SUNNY_DARK,
    primary: '#e8322b', primaryLine: '#b9221d', second: '#111', good: '#16a36a', goodLine: '#0e7a4e', onPrimary: '#fff',
  },
  candy: {
    name: { en: 'Candy', es: 'Caramelo', zh: '糖果' }, emoji: '🍬',
    fs: 1, radius: 1.4, shadow: 4, motion: true,
    colors: { bg: '#ffc9e3', ink: '#4a1d5c', soft: '#8a4b8f', card: '#fff4fa', line: '#7a2fa0' },
    primary: '#ff4fa0', primaryLine: '#c42b78', second: '#7a2fa0', good: '#2bb7a0', goodLine: '#1a8a78', onPrimary: '#fff',
  },
  arcade: {
    name: { en: 'Arcade', es: 'Arcade', zh: '街机' }, emoji: '🕹️',
    fs: 1, radius: 0.7, shadow: 5, motion: true,
    colors: { bg: '#0d0f24', ink: '#e8ecff', soft: '#9aa6e0', card: '#1a1f45', line: '#00e5ff' },
    primary: '#ff2e63', primaryLine: '#ff8fab', second: '#6c4cff', good: '#00d68f', goodLine: '#7affd0', onPrimary: '#fff',
  },
  calm: {
    name: { en: 'Calm', es: 'Tranquilo', zh: '轻松' }, emoji: '🌿',
    fs: 1.05, radius: 1, shadow: 3, motion: true,
    colors: { bg: '#f3ead8', ink: '#2c3a33', soft: '#5f6b60', card: '#fffdf6', line: '#3f5a4a' },
    primary: '#c8553d', primaryLine: '#8f3a28', second: '#2f5d50', good: '#3f7d5a', goodLine: '#2b5a40', onPrimary: '#fff',
  },
  large: {
    name: { en: 'Large text', es: 'Letra grande', zh: '大字' }, emoji: '🔎',
    fs: 1.3, radius: 0.8, shadow: 0, motion: false,
    colors: { bg: '#ffffff', ink: '#000000', soft: '#2b2b2b', card: '#ffffff', line: '#000000' },
    primary: '#b3001b', primaryLine: '#000000', second: '#000000', good: '#006b3c', goodLine: '#000000', onPrimary: '#fff',
  },
};
export const THEME_KEYS = Object.keys(THEMES);

export function themeFor(key, dark) {
  const T = THEMES[key] || THEMES.sunny;
  const C = T === THEMES.sunny && dark ? T.dark : T.colors;
  const isDark = T === THEMES.sunny ? dark : key === 'arcade';
  return { ...T, key: THEMES[key] ? key : 'sunny', C, isDark };
}
