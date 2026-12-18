import { memo } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';

const INK = '#1b1f3b';

// A "bad egg": a capsule cracked open along a jagged line, the halves knocked apart.
// With no color it draws an empty slot (dashed outline) instead.
function BadEgg({ size = 48, color, line = INK }) {
  const r = 18;
  if (!color) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={r} fill="none" stroke={line} strokeWidth={2} strokeDasharray="4 4" opacity={0.35} />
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

// A "golden egg": a shiny gold capsule with a sparkle, for favorites.
export const GoldEgg = memo(function GoldEgg({ size = 48, line = INK }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d="M6 24 A18 18 0 0 1 42 24 Z" fill="#f5b301" stroke={line} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M6 24 A18 18 0 0 0 42 24 Z" fill="#ffe680" stroke={line} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M13 15 Q16 11 21 10" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
      <Path d="M31 11 L32.5 15 L36.5 16.5 L32.5 18 L31 22 L29.5 18 L25.5 16.5 L29.5 15 Z" fill="#fff" stroke={line} strokeWidth={1} strokeLinejoin="round" />
    </Svg>
  );
});
