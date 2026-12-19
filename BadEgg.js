import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

const INK = '#1b1f3b';

// A "dud": a capsule cracked open along a jagged line, the halves knocked apart.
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

// A "gold capsule": the same round capsule as everywhere else, in polished metallic gold
// (shiny gold top, paler gold bottom, a darker seam) with sparkles.
const star = (x, y, r) => `M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`;
export const GoldCapsule = memo(function GoldCapsule({ size = 48 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <RadialGradient id="goldTop" cx="0.36" cy="0.3" r="0.8" fx="0.36" fy="0.3">
          <Stop offset="0" stopColor="#fffbe0" />
          <Stop offset="0.2" stopColor="#ffe46b" />
          <Stop offset="0.55" stopColor="#f2b10a" />
          <Stop offset="1" stopColor="#a86a00" />
        </RadialGradient>
        <LinearGradient id="goldBottom" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff3c2" />
          <Stop offset="0.55" stopColor="#f4d77a" />
          <Stop offset="1" stopColor="#c99a2e" />
        </LinearGradient>
      </Defs>
      <G transform="rotate(-14 24 26)">
        <Path d="M6 26 A18 18 0 0 1 42 26 Z" fill="url(#goldTop)" />
        <Path d="M6 26 A18 18 0 0 0 42 26 Z" fill="url(#goldBottom)" />
        <Circle cx={24} cy={26} r={18} fill="none" stroke="#7d4a00" strokeWidth={1.4} />
        <Path d="M6 26 L42 26" stroke="#7d4a00" strokeWidth={1.4} />
        <Path d="M12.5 20 C13.5 15 17 11.5 21.5 10.2" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.95} />
        <Path d="M30 38.5 C33.5 37 36.5 34 37.6 30" fill="none" stroke="#fff8d6" strokeWidth={1.6} strokeLinecap="round" opacity={0.9} />
      </G>
      <Path d={star(38, 8, 6)} fill="#fff" stroke="#e0a000" strokeWidth={0.6} />
      <Path d={star(44, 19, 3.2)} fill="#fff8c4" stroke="#e0a000" strokeWidth={0.5} />
      <Path d={star(6, 9, 2.6)} fill="#fff8c4" stroke="#e0a000" strokeWidth={0.5} />
    </Svg>
  );
});
// Older name, kept so existing code keeps working.
export const GoldEgg = GoldCapsule;
