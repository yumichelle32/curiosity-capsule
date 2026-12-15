import { memo } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { CATS } from './topics';
import { GOLD } from './trends';

const INK = '#1b1f3b';
const COLORS = Object.values(CATS).map((c) => c.color);

// Capsule positions inside the dome, computed once with a fixed seed.
const CAPS = (() => {
  let s = 42;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pts = [];
  for (let k = 0; k < 400 && pts.length < 26; k++) {
    const x = 150 + (r() * 2 - 1) * 100, y = 125 + (r() * 2 - 1) * 100, R = 15 + r() * 5;
    if (Math.hypot(x - 150, y - 125) > 100 - R || y < 85) continue;
    if (pts.some((p) => Math.hypot(p.x - x, p.y - y) < p.R + R - 3)) continue;
    pts.push({ x, y, R, a: r() * 60 - 30 });
  }
  return pts.sort((a, b) => a.y - b.y);
})();

const Capsule = ({ x, y, R, color, a = 0 }) => {
  const gold = color === GOLD;
  return (
  <G rotation={a} origin={`${x}, ${y}`}>
    <Circle cx={x} cy={y} r={R} fill={color} stroke={INK} strokeWidth={2} />
    <Path d={`M${x - R} ${y}A${R} ${R} 0 0 0 ${x + R} ${y}Z`} fill={gold ? '#ffe680' : '#fff'} stroke={INK} strokeWidth={2} />
    {gold && <Path d={`M${x + R * 0.35} ${y - R * 0.75}l${R * 0.12} ${R * 0.28}l${R * 0.28} ${R * 0.12}l${-R * 0.28} ${R * 0.12}l${-R * 0.12} ${R * 0.28}l${-R * 0.12} ${-R * 0.28}l${-R * 0.28} ${-R * 0.12}l${R * 0.28} ${-R * 0.12}Z`} fill="#fff" />}
    <Ellipse cx={x - R * 0.4} cy={y - R * 0.5} rx={R * 0.25} ry={R * 0.14} fill="#fff" opacity={0.7} />
  </G>
  );
};

const Body = memo(({ width, hot }) => (
  <Svg width={width} height={width * (470 / 300)} viewBox="0 0 300 470">
    <Ellipse cx={150} cy={458} rx={120} ry={9} fill={INK} opacity={0.18} />
    <Rect x={120} y={20} width={60} height={22} rx={8} fill="#b9221d" stroke={INK} strokeWidth={3} />
    <Circle cx={150} cy={130} r={112} fill="#eaf6ff" fillOpacity={0.55} stroke={INK} strokeWidth={4} />
    {CAPS.map((p, i) => <Capsule key={i} {...p} color={i % 6 === 2 && i / 6 < hot ? GOLD : COLORS[i % COLORS.length]} />)}
    <Path d="M80 60 A100 100 0 0 1 120 35" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
    <Path d="M60 232 H240 L262 450 H38 Z" fill="#e8322b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Path d="M60 232 H240 L244 262 H56 Z" fill="#b9221d" />
    <Path d="M232 262 L240 262 L258 446 L250 446 Z" fill="#b9221d" opacity={0.6} />
    <Circle cx={150} cy={330} r={44} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    <Rect x={104} y={392} width={92} height={46} rx={12} fill={INK} />
    <Rect x={112} y={398} width={76} height={34} rx={8} fill="#2a3060" />
  </Svg>
));

export default function Machine({ width, knob, drop, color, hot = 0 }) {
  const k = width / 300;
  const rotate = knob.interpolate({ inputRange: [0, 3], outputRange: ['0deg', '1080deg'] });
  const translateY = drop.interpolate({ inputRange: [0, 1], outputRange: [0, 120 * k] });
  const opacity = drop.interpolate({ inputRange: [0, 0.02, 1], outputRange: [0, 1, 1] });
  return (
    <View style={{ width, height: width * (470 / 300) }}>
      <Body width={width} hot={hot} />
      {/* knob */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: 104 * k, top: 320 * k, width: 92 * k, height: 20 * k,
        borderRadius: 10 * k, backgroundColor: '#ffd23f', borderWidth: 4 * k, borderColor: INK,
        alignItems: 'center', justifyContent: 'center', transform: [{ rotate }],
      }}>
        <View style={{ width: 20 * k, height: 20 * k, borderRadius: 10 * k, backgroundColor: INK }} />
      </Animated.View>
      {/* capsule that drops into the chute */}
      {color && (
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', left: 130 * k, top: 275 * k, opacity, transform: [{ translateY }],
        }}>
          <Svg width={40 * k} height={40 * k} viewBox="130 275 40 40">
            <Capsule x={150} y={295} R={16} color={color} />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}
