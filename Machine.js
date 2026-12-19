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

const Capsule = ({ x, y, R, color, a = 0, ln = INK, sw = 1, cb = '#fff' }) => {
  const gold = color === GOLD;
  return (
  <G rotation={a} origin={`${x}, ${y}`}>
    <Circle cx={x} cy={y} r={R} fill={color} stroke={ln} strokeWidth={2 * sw} />
    <Path d={`M${x - R} ${y}A${R} ${R} 0 0 0 ${x + R} ${y}Z`} fill={gold ? '#ffe680' : cb} stroke={ln} strokeWidth={2 * sw} />
    {gold && <Path d={`M${x + R * 0.35} ${y - R * 0.75}l${R * 0.12} ${R * 0.28}l${R * 0.28} ${R * 0.12}l${-R * 0.28} ${R * 0.12}l${-R * 0.12} ${R * 0.28}l${-R * 0.12} ${-R * 0.28}l${-R * 0.28} ${-R * 0.12}l${R * 0.28} ${-R * 0.12}Z`} fill="#fff" />}
    <Ellipse cx={x - R * 0.4} cy={y - R * 0.5} rx={R * 0.25} ry={R * 0.14} fill="#fff" opacity={0.7} />
  </G>
  );
};

const SKIN = { body: '#e8322b', dark: '#b9221d', knob: '#ffd23f', glass: '#eaf6ff', face: '#fffaf0', slot: '#2a3060', line: INK };
const Body = memo(({ width, hot, m }) => (
  <Svg width={width} height={width * (470 / 300)} viewBox="0 0 300 470">
    <Ellipse cx={150} cy={458} rx={120} ry={9} fill={m.line} opacity={0.18} />
    <Rect x={120} y={20} width={60} height={22} rx={8} fill={m.dark} stroke={m.line} strokeWidth={3 * (m.sw || 1)} />
    <Circle cx={150} cy={130} r={112} fill={m.glass} fillOpacity={0.55} stroke={m.line} strokeWidth={4 * (m.sw || 1)} />
    {CAPS.map((p, i) => <Capsule key={i} {...p} ln={m.line} sw={m.sw || 1} cb={m.capBottom || '#fff'} color={i % 6 === 2 && i / 6 < hot ? GOLD : (m.caps || COLORS)[i % (m.caps || COLORS).length]} />)}
    <Path d="M80 60 A100 100 0 0 1 120 35" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
    <Path d="M60 232 H240 L262 450 H38 Z" fill={m.body} stroke={m.line} strokeWidth={4 * (m.sw || 1)} strokeLinejoin="round" />
    <Path d="M60 232 H240 L244 262 H56 Z" fill={m.dark} />
    <Path d="M232 262 L240 262 L258 446 L250 446 Z" fill={m.dark} opacity={0.6} />
    <Circle cx={150} cy={330} r={44} fill={m.face} stroke={m.line} strokeWidth={4 * (m.sw || 1)} />
    <Rect x={104} y={392} width={92} height={46} rx={12} fill={m.line} />
    <Rect x={112} y={398} width={76} height={34} rx={8} fill={m.slot} />
  </Svg>
));

// Confetti pieces for the opening burst, spread evenly around a circle.
const BURST = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2 + (i % 2) * 0.1;
  const d = 85 + (i % 5) * 22;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d - 40, size: 8 + (i % 3) * 3, round: i % 3 !== 0 };
});

export default function Machine({ width, knob, drop, shake, pop, color, hot = 0, skin }) {
  const m = skin || SKIN;
  const k = width / 300;
  const gold = color === GOLD;
  const rotate = knob.interpolate({ inputRange: [0, 3], outputRange: ['0deg', '1080deg'] });
  const translateY = drop.interpolate({ inputRange: [0, 1], outputRange: [0, 120 * k] });
  const opacity = drop.interpolate({ inputRange: [0, 0.02, 1], outputRange: [0, 1, 1] });
  // Whole machine wobbles while the knob turns.
  const wobble = shake.interpolate({ inputRange: [-1, 1], outputRange: ['-2.5deg', '2.5deg'] });
  const wobbleX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-4, 4] });
  // Capsule halves fly apart when it opens.
  const topY = pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, -22 * k, -16 * k] });
  const topRot = pop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-28deg'] });
  const botY = pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 10 * k, 6 * k] });
  const botRot = pop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '14deg'] });
  const flash = pop.interpolate({ inputRange: [0, 0.15, 0.6, 1], outputRange: [0, 1, 0.3, 0] });
  const flashScale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, gold ? 3.2 : 2.2] });
  const cx = 150 * k, cy = 415 * k; // where the capsule lands
  const pieceColors = gold ? [GOLD, '#fff3b0', '#ffffff', '#ffb300'] : m.caps || COLORS;
  const R = 16 * k;
  const half = (top) => (
    <Svg width={R * 2 + 4} height={R + 4} viewBox={`${-R - 2} ${top ? -R - 2 : -2} ${R * 2 + 4} ${R + 4}`}>
      {top ? (
        <>
          <Path d={`M${-R} 0A${R} ${R} 0 0 1 ${R} 0Z`} fill={color} stroke={m.line} strokeWidth={2.5 * (m.sw || 1)} />
          <Ellipse cx={-R * 0.4} cy={-R * 0.5} rx={R * 0.25} ry={R * 0.14} fill="#fff" opacity={0.7} />
        </>
      ) : (
        <Path d={`M${-R} 0A${R} ${R} 0 0 0 ${R} 0Z`} fill={gold ? '#ffe680' : m.capBottom || '#fff'} stroke={m.line} strokeWidth={2.5 * (m.sw || 1)} />
      )}
    </Svg>
  );
  return (
    <Animated.View style={{ width, height: width * (470 / 300), transform: [{ translateX: wobbleX }, { rotate: wobble }] }}>
      <Body width={width} hot={hot} m={m} />
      {/* knob */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: 104 * k, top: 320 * k, width: 92 * k, height: 20 * k,
        borderRadius: 10 * k, backgroundColor: m.knob, borderWidth: 4 * k * (m.sw || 1), borderColor: m.line,
        alignItems: 'center', justifyContent: 'center', transform: [{ rotate }],
      }}>
        <View style={{ width: 20 * k, height: 20 * k, borderRadius: 10 * k, backgroundColor: m.line }} />
      </Animated.View>
      {color && (
        <>
          {/* light flash behind the capsule as it opens */}
          <Animated.View pointerEvents="none" style={{
            position: 'absolute', left: cx - 30 * k, top: cy - 30 * k, width: 60 * k, height: 60 * k, borderRadius: 30 * k,
            backgroundColor: gold ? '#fff3b0' : '#ffffff', opacity: flash, transform: [{ scale: flashScale }],
          }} />
          {/* the capsule: drops into the chute, then its halves pop apart */}
          <Animated.View pointerEvents="none" style={{
            position: 'absolute', left: cx - R - 2, top: 295 * k - R - 2, opacity, transform: [{ translateY }],
          }}>
            <Animated.View style={{ transform: [{ translateY: topY }, { rotate: topRot }] }}>{half(true)}</Animated.View>
            <Animated.View style={{ marginTop: -2, transform: [{ translateY: botY }, { rotate: botRot }] }}>{half(false)}</Animated.View>
          </Animated.View>
          {/* confetti burst */}
          {BURST.map((b, i) => (
            <Animated.View key={i} pointerEvents="none" style={{
              position: 'absolute', left: cx - b.size / 2, top: cy - b.size / 2,
              width: b.size * (b.round ? 1 : 1.8), height: b.size, borderRadius: b.round ? b.size : 1.5,
              backgroundColor: pieceColors[i % pieceColors.length],
              opacity: pop.interpolate({ inputRange: [0, 0.05, 0.7, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: pop.interpolate({ inputRange: [0, 1], outputRange: [0, b.dx * k * (gold ? 1.3 : 1)] }) },
                { translateY: pop.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, b.dy * k * (gold ? 1.3 : 1), b.dy * k * (gold ? 1.3 : 1) + 22 * k] }) },
                { rotate: pop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * 240}deg`] }) },
              ],
            }} />
          ))}
        </>
      )}
    </Animated.View>
  );
}
