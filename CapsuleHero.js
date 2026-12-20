// The calm looks show one big floating capsule instead of the cartoon gacha machine.
// It uses the same animation values as the machine, so twisting works the same way:
//   knob  0→3  the capsule spins while it is being "twisted"
//   shake -1↔1 it wobbles side to side
//   drop  0→1  it hops and lands (bounce)
//   pop   0→1  the top half lifts open with a soft flash
import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { GOLD } from './trends';

function Half({ D, color, top, gloss }) {
  const r = D / 2;
  return (
    <View style={{
      width: D, height: r, backgroundColor: color, overflow: 'hidden',
      shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: top ? 2 : 8 },
      ...(top ? { borderTopLeftRadius: r, borderTopRightRadius: r } : { borderBottomLeftRadius: r, borderBottomRightRadius: r }),
    }}>
      {top && gloss && (
        <View style={{ position: 'absolute', left: D * 0.2, top: D * 0.12, width: D * 0.16, height: D * 0.1, borderRadius: D, backgroundColor: '#fff', opacity: 0.55, transform: [{ rotate: '-30deg' }] }} />
      )}
      {!top && <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: r * 0.45, backgroundColor: '#000', opacity: 0.04 }} />}
    </View>
  );
}

function Capsule({ D, top, bottom, gloss, tilt = '-14deg', style }) {
  return (
    <View style={[{ width: D, height: D, transform: [{ rotate: tilt }] }, style]}>
      <Half D={D} color={top} top gloss={gloss} />
      <Half D={D} color={bottom} />
    </View>
  );
}

export default function CapsuleHero({ width, knob, drop, shake, pop, color, skin, motion = true }) {
  const H = 190;
  const D = 116;
  const open = !!color;
  const topColor = color === GOLD ? skin.hot : skin.top;

  // The two little capsules drift up and down slowly.
  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!motion) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [motion]);
  const f1 = float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const f2 = float.interpolate({ inputRange: [0, 1], outputRange: [0, 6] });

  const spin = knob.interpolate({ inputRange: [0, 3], outputRange: ['0deg', '720deg'] });
  const wobbleX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] });
  const hop = drop.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, -30, 0] });
  const zero = useRef(new Animated.Value(0)).current;
  const lid = open ? pop : zero;
  const topY = lid.interpolate({ inputRange: [0, 1], outputRange: [0, -16] });
  const topX = lid.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const topRot = lid.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-18deg'] });
  const botY = lid.interpolate({ inputRange: [0, 1], outputRange: [0, 5] });
  const flash = lid.interpolate({ inputRange: [0, 0.2, 0.7, 1], outputRange: [0, 0.9, 0.3, 0] });
  const flashScale = lid.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6] });
  const cx = width / 2;

  return (
    <View style={{ width, height: H }}>
      {/* small capsules around the big one */}
      <Animated.View style={{ position: 'absolute', left: cx - 118, top: 92, opacity: 0.85, transform: [{ translateY: f1 }] }}>
        <Capsule D={40} top={skin.top} bottom={skin.bottom} gloss={skin.gloss} tilt="20deg" />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', left: cx + 80, top: 30, opacity: 0.7, transform: [{ translateY: f2 }] }}>
        <Capsule D={30} top={skin.top} bottom={skin.bottom} gloss={skin.gloss} tilt="-30deg" />
      </Animated.View>
      {/* shadow on the "floor" */}
      <View style={{ position: 'absolute', left: cx - 44, top: 166, width: 88, height: 12, borderRadius: 44, backgroundColor: '#000', opacity: 0.09 }} />
      {/* soft light behind the capsule as it opens */}
      <Animated.View pointerEvents="none" style={{
        position: 'absolute', left: cx - 60, top: 34, width: 120, height: 120, borderRadius: 60,
        backgroundColor: color === GOLD ? skin.hot : '#ffffff', opacity: flash, transform: [{ scale: flashScale }],
      }} />
      {/* the big capsule */}
      <Animated.View style={{
        position: 'absolute', left: cx - D / 2, top: 36, width: D, height: D,
        transform: [{ translateX: wobbleX }, { translateY: hop }, { rotate: spin }, { rotate: '-14deg' }],
      }}>
        <Animated.View style={{ transform: [{ translateX: topX }, { translateY: topY }, { rotate: topRot }] }}>
          <Half D={D} color={topColor} top gloss={skin.gloss} />
        </Animated.View>
        <Animated.View style={{ transform: [{ translateY: botY }] }}>
          <Half D={D} color={skin.bottom} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

// Faint topographic-map rings for the Outdoor look, drawn behind everything.
export function Contour({ color }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      <Svg width="100%" height="100%">
        {Array.from({ length: 30 }, (_, i) => (
          <Circle key={i} cx="82%" cy="12%" r={18 + i * 22 + (i % 3) * 3} stroke={color} strokeOpacity={0.09} strokeWidth={1} fill="none" />
        ))}
      </Svg>
    </View>
  );
}

// A light sprinkle of little shapes (hearts, stars, dots…) behind the top of the screen,
// so the calmer looks still feel playful.
const SPOTS = (() => {
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 22 }, (_, i) => ({ x: r(), y: r() * 900, size: 10 + r() * 12, rot: r() * 40 - 20, i }));
})();
export function Sprinkles({ set }) {
  if (!set) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 900 }}>
      {SPOTS.map((p) => (
        <Text key={p.i} style={{
          position: 'absolute', left: `${p.x * 92}%`, top: p.y, fontSize: p.size, opacity: 0.55,
          color: set.colors[p.i % set.colors.length], transform: [{ rotate: `${p.rot}deg` }],
        }}>{set.glyphs[p.i % set.glyphs.length]}</Text>
      ))}
    </View>
  );
}
