import { memo } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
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

const Capsule = ({ x, y, R, color, a = 0, ln = INK, sw = 1, cb = '#fff', gt, gb }) => {
  const gold = color === GOLD;
  return (
  <G rotation={a} origin={`${x}, ${y}`}>
    <Circle cx={x} cy={y} r={R} fill={gold && gt ? gt : color} stroke={ln} strokeWidth={2 * sw} />
    <Path d={`M${x - R} ${y}A${R} ${R} 0 0 0 ${x + R} ${y}Z`} fill={gold ? gb || '#ffe680' : cb} stroke={ln} strokeWidth={2 * sw} />
    {gold && <Path d={`M${x + R * 0.35} ${y - R * 0.75}l${R * 0.12} ${R * 0.28}l${R * 0.28} ${R * 0.12}l${-R * 0.28} ${R * 0.12}l${-R * 0.12} ${R * 0.28}l${-R * 0.12} ${-R * 0.28}l${-R * 0.28} ${-R * 0.12}l${R * 0.28} ${-R * 0.12}Z`} fill="#fff" />}
    <Ellipse cx={x - R * 0.4} cy={y - R * 0.5} rx={R * 0.25} ry={R * 0.14} fill="#fff" opacity={0.7} />
  </G>
  );
};

// Little decorations that give each look's machine its own personality.
const heart = (x, y, k) => `M${x} ${y + 3 * k} C${x - 6 * k} ${y - 2 * k} ${x - 3 * k} ${y - 7 * k} ${x} ${y - 3.5 * k} C${x + 3 * k} ${y - 7 * k} ${x + 6 * k} ${y - 2 * k} ${x} ${y + 3 * k} Z`;
const star4 = (x, y, r) => `M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`;
const Flower = ({ x, y, r, c, mid }) => (
  <G>
    {[0, 72, 144, 216, 288].map((a) => (
      <Circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * r} cy={y + Math.sin((a * Math.PI) / 180) * r} r={r * 0.75} fill={c} />
    ))}
    <Circle cx={x} cy={y} r={r * 0.6} fill={mid} />
  </G>
);
function Deco({ m }) {
  const L = m.line;
  switch (m.deco) {
    case 'bow': // Coquette: a satin bow on the lid, pearls on the band, hearts on the body
      return (
        <G>
          {Array.from({ length: 9 }, (_, i) => <Circle key={i} cx={74 + i * 19} cy={247} r={4.5} fill="#fffaf5" stroke={L} strokeWidth={0.8} />)}
          <Path d={heart(88, 300, 2.2)} fill="#e0577c" />
          <Path d={heart(214, 372, 1.8)} fill="#fff" stroke={L} strokeWidth={0.8} />
          <Path d={heart(80, 410, 1.5)} fill="#fff" stroke={L} strokeWidth={0.8} />
          <Path d={heart(222, 300, 1.4)} fill="#e0577c" />
          <G>
            <Path d="M150 30 C128 8 106 14 110 32 C113 46 134 40 150 30 Z" fill="#e0577c" stroke={L} strokeWidth={1.4} />
            <Path d="M150 30 C172 8 194 14 190 32 C187 46 166 40 150 30 Z" fill="#e0577c" stroke={L} strokeWidth={1.4} />
            <Path d="M146 32 L132 62 L142 58 L148 66 Z" fill="#c43a63" stroke={L} strokeWidth={1.2} />
            <Path d="M154 32 L168 62 L158 58 L152 66 Z" fill="#c43a63" stroke={L} strokeWidth={1.2} />
            <Circle cx={150} cy={31} r={7} fill="#f2a7b5" stroke={L} strokeWidth={1.4} />
          </G>
        </G>
      );
    case 'ribbon':
    case 'cherries':
    case 'gingham':
    case 'clouds':
    case 'tulips': {
      const d = m.deco;
      const pearls = d !== 'gingham';
      return (
        <G>
          {pearls && <Rect x={60} y={262} width={180} height={3} fill="#ffffff" />}
          {pearls && Array.from({ length: 11 }, (_, i) => <Circle key={i} cx={70 + i * 16} cy={247} r={3.6} fill="#ffffff" stroke={m.body} strokeWidth={0.8} />)}
          {d === 'gingham' && [0, 1].map((r) => Array.from({ length: 18 }, (_, i) => <Rect key={r + '-' + i} x={60 + i * 10} y={246 + r * 8} width={10} height={8} fill={(i + r) % 2 ? '#ffffff' : m.dark} />))}
          {d === 'cherries' && (
            <G>
              <Path d="M150 30 C146 40 141 48 137 54 M150 30 C154 40 160 50 165 56" stroke="#4f7a3a" strokeWidth={2} fill="none" strokeLinecap="round" />
              <Path d="M150 30 C158 17 173 17 180 24 C171 33 158 34 150 30 Z" fill="#6fa05a" stroke={L} strokeWidth={1} />
              <Circle cx={136} cy={63} r={11} fill={m.dark} stroke={L} strokeWidth={1} />
              <Circle cx={166} cy={65} r={11} fill={m.dark} stroke={L} strokeWidth={1} />
              <Circle cx={132} cy={59} r={2.6} fill="#ffffff" />
              <Circle cx={162} cy={61} r={2.6} fill="#ffffff" />
            </G>
          )}
          {d === 'clouds' && [[78, 296, 1.2], [188, 372, 1.3], [94, 412, 0.8]].map(([x, y, k], i) => (
            <Path key={i} transform={`translate(${x} ${y}) scale(${k})`} d="M0 12 C-2 3 9 -1 14 5 C18 -4 31 0 29 9 C36 9 36 18 27 18 L5 18 C-2 18 -3 13 0 12 Z" fill="#ffffff" stroke={L} strokeWidth={0.8} />
          ))}
          {d === 'tulips' && [[84, 330, 1.3], [216, 398, 1.1]].map(([x, y, k], i) => (
            <G key={i} transform={`translate(${x} ${y}) scale(${k})`}>
              <Path d="M0 0 L0 26 M0 22 C-9 20 -12 14 -11 8 C-5 10 -1 15 0 22 Z" stroke="#7f9b78" strokeWidth={1.6} fill="#9ab890" />
              <Path d="M0 2 C-9 -2 -10 -15 -7 -21 L-2 -14 L0 -23 L2 -14 L7 -21 C10 -15 9 -2 0 2 Z" fill={m.caps[3]} stroke={L} strokeWidth={0.8} />
            </G>
          ))}
          <Path d={star4(222, 300, 7)} fill="#ffffff" />
          <Path d={star4(236, 322, 4)} fill={m.dark} />
          <Path d={star4(80, 404, 5)} fill="#ffffff" />
          <Path d={star4(46, 70, 7)} fill={m.dark} />
          <Path d={star4(258, 52, 5)} fill="#e87ea1" />
        </G>
      );
    }
    case 'flower': // Clean Girl: daisies and gold sparkles
      return (
        <G>
          <Flower x={86} y={300} r={7} c="#ffffff" mid="#e9b949" />
          <Flower x={216} y={392} r={5.5} c="#f6d6c8" mid="#c9a46a" />
          <Flower x={78} y={408} r={4.5} c="#ffffff" mid="#e9b949" />
          <Path d={star4(220, 296, 9)} fill="#c9a46a" />
          <Path d={star4(232, 318, 5)} fill="#c9a46a" />
          <Path d={star4(46, 70, 8)} fill="#c9a46a" />
          <Path d={star4(258, 52, 6)} fill="#e9b949" />
          <Rect x={60} y={258} width={180} height={3} fill="#c9a46a" />
        </G>
      );
    case 'stars': // Mono: a crescent moon and a little constellation
      return (
        <G>
          <Path d="M92 280 A22 22 0 1 0 108 318 A17 17 0 1 1 92 280 Z" fill="#f2efe9" />
          <Path d={star4(212, 292, 7)} fill="#f2efe9" />
          <Path d={star4(226, 330, 4)} fill="#c9a46a" />
          <Path d={star4(206, 360, 5)} fill="#f2efe9" />
          <Path d="M212 292 L226 330 L206 360" stroke="#f2efe9" strokeWidth={0.8} strokeDasharray="2 3" fill="none" />
          <Path d={star4(80, 404, 4)} fill="#c9a46a" />
          <Path d={star4(40, 80, 7)} fill="#f2efe9" />
          <Path d={star4(262, 40, 5)} fill="#c9a46a" />
          <Circle cx={270} cy={110} r={2} fill="#f2efe9" />
          <Circle cx={28} cy={150} r={2} fill="#f2efe9" />
        </G>
      );
    case 'coffee': // Mocha: a latte cup sticker and coffee beans
      return (
        <G>
          <G transform="rotate(-10 88 310)">
            <Rect x={70} y={296} width={34} height={30} rx={6} fill="#faf4ee" stroke={L} strokeWidth={1.6} />
            <Path d="M104 304 C116 304 116 320 104 320" fill="none" stroke={L} strokeWidth={1.6} />
            <Path d="M78 300 C82 302 92 302 96 300" stroke="#c9a46a" strokeWidth={2} fill="none" />
            <Path d="M80 288 C76 282 84 280 80 274 M92 288 C88 282 96 280 92 274" stroke="#faf4ee" strokeWidth={2} fill="none" strokeLinecap="round" />
          </G>
          {[[214, 300, 20], [226, 360, -30], [78, 404, 40], [208, 410, 10]].map(([x, y, a], i) => (
            <G key={i} rotation={a} origin={`${x}, ${y}`}>
              <Ellipse cx={x} cy={y} rx={7} ry={10} fill="#3b2419" />
              <Path d={`M${x} ${y - 8} C${x - 3} ${y - 2} ${x + 3} ${y + 2} ${x} ${y + 8}`} stroke="#a66f52" strokeWidth={1.5} fill="none" />
            </G>
          ))}
        </G>
      );
    case 'stamp': // Editorial: a red "No. 12" stamp and newspaper lines
      return (
        <G>
          <G transform="rotate(-14 90 300)">
            <Circle cx={90} cy={300} r={22} fill="none" stroke="#d81f3a" strokeWidth={2} />
            <Circle cx={90} cy={300} r={17} fill="none" stroke="#d81f3a" strokeWidth={0.8} />
            <SvgText x={90} y={298} fontSize={9} fontWeight="700" fill="#d81f3a" textAnchor="middle">NO.</SvgText>
            <SvgText x={90} y={310} fontSize={12} fontWeight="700" fill="#d81f3a" textAnchor="middle">12</SvgText>
          </G>
          {[0, 1, 2, 3, 4].map((i) => <Rect key={i} x={200} y={286 + i * 9} width={i === 4 ? 18 : 32} height={3} fill="#111" opacity={0.75} />)}
          <Rect x={66} y={404} width={30} height={14} fill="#f5c518" />
          <SvgText x={81} y={414} fontSize={8} fontWeight="700" fill="#111" textAnchor="middle">EXTRA</SvgText>
          <Path d={star4(220, 404, 7)} fill="#1d4ed8" />
        </G>
      );
    case 'stripe': // Minimal: a playful rainbow stripe across the body
      return (
        <G>
          {['#30d158', '#ffd60a', '#ff9f0a', '#ff453a', '#bf5af2', '#0a84ff'].map((c, i) => (
            <Rect key={c} x={61 - i * 0.2} y={264 + i * 3.4} width={178 + i * 0.4} height={3.4} fill={c} />
          ))}
          <Circle cx={88} cy={404} r={5} fill="#30d158" />
          <Circle cx={212} cy={404} r={5} fill="#ff9f0a" />
        </G>
      );
    case 'monogram': // Private: gold double rail, crest badge and diamonds
      return (
        <G>
          <Rect x={61} y={262} width={178} height={1.4} fill={m.knob} />
          <Rect x={61} y={266} width={178} height={0.8} fill={m.knob} opacity={0.6} />
          <Circle cx={88} cy={312} r={15} fill="none" stroke={m.knob} strokeWidth={1.2} />
          <Circle cx={88} cy={312} r={11.5} fill="none" stroke={m.knob} strokeWidth={0.6} />
          <SvgText x={88} y={319} fontSize={19} fontFamily="Cormorant-Medium" fill={m.knob} textAnchor="middle">C</SvgText>
          {[[212, 312], [88, 404], [212, 404]].map(([x, y], i) => (
            <Path key={i} d={`M${x} ${y - 5}L${x + 4} ${y}L${x} ${y + 5}L${x - 4} ${y}Z`} fill={m.knob} />
          ))}
        </G>
      );
    case 'rivets': // Outdoor: rivets, a mountain badge and a compass
      return (
        <G>
          {[[70, 274], [230, 274], [56, 432], [244, 432], [150, 274]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3.5} fill="#a3aa9f" stroke="#1c201d" strokeWidth={1} />)}
          <G>
            <Rect x={66} y={292} width={40} height={30} rx={4} fill="#C9A66B" />
            <Path d="M70 318 L82 300 L88 308 L94 298 L102 318 Z" fill="#2b2f2c" />
            <Path d="M80 303 L82 300 L84 303 Z" fill="#fff" />
          </G>
          <Circle cx={214} cy={312} r={15} fill="#e8e4d6" stroke="#1c201d" strokeWidth={1.5} />
          <Path d="M214 300 L218 312 L214 324 L210 312 Z" fill="#e46b3c" />
          <Path d="M214 312 L218 312 L214 324 L210 312 Z" fill="#2b2f2c" />
          <Path d={`M74 406 l8 0 M78 402 l0 8`} stroke="#C9A66B" strokeWidth={2} />
          <Path d={`M218 404 l8 8 M226 404 l-8 8`} stroke="#C9A66B" strokeWidth={2} />
        </G>
      );
    default:
      return null;
  }
}

const SKIN = { body: '#e8322b', dark: '#b9221d', knob: '#ffd23f', glass: '#eaf6ff', face: '#fffaf0', slot: '#2a3060', line: INK };
const Body = memo(({ width, hot, m }) => (
  <Svg width={width} height={width * (470 / 300)} viewBox="0 0 300 470">
    <Ellipse cx={150} cy={458} rx={120} ry={9} fill={m.line} opacity={0.18} />
    <Rect x={120} y={20} width={60} height={22} rx={8} fill={m.dark} stroke={m.line} strokeWidth={3 * (m.sw || 1)} />
    <Circle cx={150} cy={130} r={112} fill={m.glass} fillOpacity={0.55} stroke={m.line} strokeWidth={4 * (m.sw || 1)} />
    {CAPS.map((p, i) => <Capsule key={i} {...p} ln={m.line} sw={m.sw || 1} cb={m.capBottom || '#fff'} gt={m.goldTop} gb={m.goldBottom} color={i % 6 === 2 && i / 6 < hot ? GOLD : (m.caps || COLORS)[i % (m.caps || COLORS).length]} />)}
    <Path d="M80 60 A100 100 0 0 1 120 35" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
    <Path d="M60 232 H240 L262 450 H38 Z" fill={m.body} stroke={m.line} strokeWidth={4 * (m.sw || 1)} strokeLinejoin="round" />
    <Path d="M60 232 H240 L244 262 H56 Z" fill={m.dark} />
    <Path d="M232 262 L240 262 L258 446 L250 446 Z" fill={m.dark} opacity={0.6} />
    <Circle cx={150} cy={330} r={44} fill={m.face} stroke={m.line} strokeWidth={4 * (m.sw || 1)} />
    <Rect x={104} y={392} width={92} height={46} rx={12} fill={m.line} />
    <Rect x={112} y={398} width={76} height={34} rx={8} fill={m.slot} />
    <Deco m={m} />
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
          <Path d={`M${-R} 0A${R} ${R} 0 0 1 ${R} 0Z`} fill={gold && m.goldTop ? m.goldTop : color} stroke={m.line} strokeWidth={2.5 * (m.sw || 1)} />
          <Ellipse cx={-R * 0.4} cy={-R * 0.5} rx={R * 0.25} ry={R * 0.14} fill="#fff" opacity={0.7} />
        </>
      ) : (
        <Path d={`M${-R} 0A${R} ${R} 0 0 0 ${R} 0Z`} fill={gold ? m.goldBottom || '#ffe680' : m.capBottom || '#fff'} stroke={m.line} strokeWidth={2.5 * (m.sw || 1)} />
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
