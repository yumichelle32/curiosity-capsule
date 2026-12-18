import { memo } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

const INK = '#1b1f3b';

// A "bad egg": a capsule cracked open along a jagged line, the halves knocked apart.
// With no color it draws an empty slot (dashed outline) instead.
function BadEgg({ size = 48, color, line = INK, whole = false }) {
  const r = 18;
  if (!color) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={r} fill="none" stroke={line} strokeWidth={2} strokeDasharray="4 4" opacity={0.35} />
      </Svg>
    );
  }
  if (whole) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Path d="M6 24 A18 18 0 0 1 42 24 Z" fill={color} opacity={0.75} stroke={line} strokeWidth={2} />
        <Path d="M6 24 A18 18 0 0 0 42 24 Z" fill="#f1ece0" stroke={line} strokeWidth={2} />
      </Svg>
    );
  }
  // Jagged crack across the middle, shared by both halves.
  const crack = 'L36 24 L32 20 L28 26 L24 21 L20 27 L16 21 L12 25';
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {/* top half, tilted up and to the left */}
      <G transform="rotate(-14 6 24) translate(0 -3)">
        <Path d={`M6 24 A18 18 0 0 1 42 24 ${crack} Z`} fill={color} opacity={0.75} stroke={line} strokeWidth={2} strokeLinejoin="round" />
        <Path d="M14 13 L18 17" stroke={line} strokeWidth={1.5} strokeLinecap="round" />
      </G>
      {/* bottom half, cracked */}
      <G transform="translate(0 3)">
        <Path d={`M6 24 A18 18 0 0 0 42 24 ${crack} Z`} fill="#f1ece0" stroke={line} strokeWidth={2} strokeLinejoin="round" />
        <Path d="M30 30 L27 35 L30 38" fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </G>
    </Svg>
  );
}

export default memo(BadEgg);

// A "golden egg": a real egg shape in shiny gold, with a highlight and two sparkles.
const EGG = 'M24 5 C32.5 5 39 17.5 39 28.5 C39 38 32.5 44 24 44 C15.5 44 9 38 9 28.5 C9 17.5 15.5 5 24 5 Z';
const star = (x, y, r) => `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`;
export const GoldEgg = memo(function GoldEgg({ size = 48, line = INK }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#fff3b0" />
          <Stop offset="0.45" stopColor="#ffc928" />
          <Stop offset="1" stopColor="#d98e00" />
        </LinearGradient>
      </Defs>
      <Path d={EGG} fill="url(#gold)" stroke={line} strokeWidth={2} />
      <Path d="M16 16 C17.5 12 20 10 22 9.5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
      <Path d="M14.5 22 L14.5 25" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      <Path d={star(37, 9, 5)} fill="#fff" stroke={line} strokeWidth={1} strokeLinejoin="round" />
      <Path d={star(41, 19, 3)} fill="#fff" stroke={line} strokeWidth={0.8} strokeLinejoin="round" />
    </Svg>
  );
});
