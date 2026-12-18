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
