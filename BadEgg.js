import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

const INK = '#1b1f3b';

// A "bad egg": a capsule cracked open along a jagged line, the halves knocked apart.
// With no color it draws an empty slot (dashed outline) instead.
function BadEgg({ size = 48, color, line = INK, whole = false, shell = '#f1ece0', sw = 1 }) {
  const r = 18;
  if (!color) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={r} fill="none" stroke={line} strokeWidth={2 * sw} strokeDasharray="4 4" opacity={0.35} />
      </Svg>
    );
  }
  if (whole) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Path d="M6 24 A18 18 0 0 1 42 24 Z" fill={color} opacity={0.75} stroke={line} strokeWidth={2 * sw} />
        <Path d="M6 24 A18 18 0 0 0 42 24 Z" fill={shell} stroke={line} strokeWidth={2 * sw} />
      </Svg>
    );
  }
  // Jagged crack across the middle, shared by both halves.
  const crack = 'L36 24 L32 20 L28 26 L24 21 L20 27 L16 21 L12 25';
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {/* top half, tilted up and to the left */}
      <G transform="rotate(-14 6 24) translate(0 -3)">
        <Path d={`M6 24 A18 18 0 0 1 42 24 ${crack} Z`} fill={color} opacity={0.75} stroke={line} strokeWidth={2 * sw} strokeLinejoin="round" />
        <Path d="M14 13 L18 17" stroke={line} strokeWidth={1.5 * sw} strokeLinecap="round" />
      </G>
      {/* bottom half, cracked */}
      <G transform="translate(0 3)">
        <Path d={`M6 24 A18 18 0 0 0 42 24 ${crack} Z`} fill={shell} stroke={line} strokeWidth={2 * sw} strokeLinejoin="round" />
        <Path d="M30 30 L27 35 L30 38" fill="none" stroke={line} strokeWidth={1.5 * sw} strokeLinecap="round" strokeLinejoin="round" />
      </G>
    </Svg>
  );
}

export default memo(BadEgg);

// A "golden egg": a real egg shape in polished metallic gold (radial shine, darker rim,
// a reflected band near the bottom) with sparkles.
const EGG = 'M24 5 C32.5 5 39 17.5 39 28.5 C39 38 32.5 44 24 44 C15.5 44 9 38 9 28.5 C9 17.5 15.5 5 24 5 Z';
const star = (x, y, r) => `M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`;
export const GoldEgg = memo(function GoldEgg({ size = 48 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <RadialGradient id="goldBody" cx="0.36" cy="0.34" r="0.75" fx="0.36" fy="0.34">
          <Stop offset="0" stopColor="#fffbe0" />
          <Stop offset="0.18" stopColor="#ffe46b" />
          <Stop offset="0.45" stopColor="#f6b80c" />
          <Stop offset="0.75" stopColor="#c47f00" />
          <Stop offset="1" stopColor="#7d4a00" />
        </RadialGradient>
        <LinearGradient id="goldBand" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7d4a00" stopOpacity="0" />
          <Stop offset="0.6" stopColor="#7d4a00" stopOpacity="0.35" />
          <Stop offset="0.8" stopColor="#ffd84d" stopOpacity="0.55" />
          <Stop offset="1" stopColor="#7d4a00" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Path d={EGG} fill="url(#goldBody)" />
      <Path d={EGG} fill="url(#goldBand)" />
      <Path d={EGG} fill="none" stroke="#6b3f00" strokeWidth={1.6} />
      <Path d="M14.5 20 C15 14 18.5 9.5 22.5 8.2" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.95} />
      <Ellipse cx={15.6} cy={25.5} rx={1.4} ry={2.2} fill="#fff" opacity={0.8} />
      <Path d="M31 39 C34 37 36 34 36.6 30.5" fill="none" stroke="#ffe680" strokeWidth={1.6} strokeLinecap="round" opacity={0.9} />
      <Path d={star(36, 10, 6)} fill="#fff" stroke="#e0a000" strokeWidth={0.6} />
      <Path d={star(42, 20, 3.2)} fill="#fff8c4" stroke="#e0a000" strokeWidth={0.5} />
      <Path d={star(8, 9, 2.6)} fill="#fff8c4" stroke="#e0a000" strokeWidth={0.5} />
    </Svg>
  );
});
