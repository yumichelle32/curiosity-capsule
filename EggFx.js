import { memo } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import BadEgg, { GoldEgg } from './BadEgg';

const RAYS = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);

// How the effects look in the original Sunny style. Each look can change any of these (themes.js `fx`).
const DEFAULT_FX = {
  spark: '#f5b301', glyphs: ['★', '✦'], sparkSize: 22,
  rareBg: 'rgba(255, 250, 240, 0.88)', rays: 12, ray: '#ffd84d', rayW: 14, rayH: 70, rayOpacity: 0.7, ring: null,
  bravo: { color: '#e8322b', size: 54, weight: '900', spacing: -1, shadow: '#f5b301' },
  sub: { color: '#1b1f3b', size: 20, weight: '800' },
  badShell: '#f1ece0', badLine: null, badSw: 1,
};
const font = (o) => (o.font ? { fontFamily: o.font } : { fontWeight: o.weight });

// Little animation shown over the capsule card when it becomes a golden egg or a bad egg.
// `p` runs from 0 to 1; the parent starts it and clears `type` when it ends.
function EggFx({ type, p, color, line, title, sub, fx: themeFx }) {
  if (!type) return null;
  const fx = { ...DEFAULT_FX, ...(themeFx || {}) };
  const glyph = (i) => fx.glyphs[i % fx.glyphs.length];
  const sparkStyle = { color: fx.spark, fontSize: fx.sparkSize };
  if (type === 'rare') {
    // A trending ("rare") capsule: gold rays spin out behind a bouncing "Bravo!".
    const show = p.interpolate({ inputRange: [0, 0.08, 0.82, 1], outputRange: [0, 1, 1, 0] });
    const pop = p.interpolate({ inputRange: [0, 0.15, 0.25, 0.32, 1], outputRange: [0.3, 1.25, 0.92, 1, 1] });
    const turn = p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '70deg'] });
    const rayLen = p.interpolate({ inputRange: [0, 0.3], outputRange: [0.2, 1], extrapolate: 'clamp' });
    return (
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, st.center, st.rareBg, { backgroundColor: fx.rareBg, opacity: show }]}>
        <Animated.View style={[st.center, st.over, { transform: [{ rotate: turn }, { scale: rayLen }] }]}>
          {Array.from({ length: fx.rays }, (_, i) => (
            <View key={i} style={[st.ray, {
              width: fx.rayW, height: fx.rayH, borderRadius: fx.rayW / 2, backgroundColor: fx.ray, opacity: fx.rayOpacity,
              transform: [{ rotate: `${(i * 360) / fx.rays}deg` }, { translateY: -(fx.rayH / 2 + 60) }],
            }]} />
          ))}
        </Animated.View>
        {fx.ring && [0, 0.12].map((delay, i) => (
          <Animated.View key={'r' + i} style={[st.over, {
            width: 120, height: 120, borderRadius: 60, borderWidth: 1.5, borderColor: fx.ring,
            opacity: p.interpolate({ inputRange: [delay, delay + 0.1, delay + 0.6], outputRange: [0, 0.9, 0], extrapolate: 'clamp' }),
            transform: [{ scale: p.interpolate({ inputRange: [delay, delay + 0.6], outputRange: [0.4, 2.6], extrapolate: 'clamp' }) }],
          }]} />
        ))}
        {RAYS.map((a, i) => {
          const d = p.interpolate({ inputRange: [0.1, 0.55], outputRange: [20, 130], extrapolate: 'clamp' });
          const o = p.interpolate({ inputRange: [0.1, 0.25, 0.6], outputRange: [0, 1, 0], extrapolate: 'clamp' });
          return (
            <Animated.Text key={i} style={[st.spark, sparkStyle, { opacity: o, transform: [
              { translateX: Animated.multiply(d, Math.cos(a)) }, { translateY: Animated.multiply(d, Math.sin(a) * 0.7) }] }]}>
              {glyph(i)}
            </Animated.Text>
          );
        })}
        <Animated.View style={[st.center, { transform: [{ scale: pop }] }]}>
          <Text style={[st.bravo, font(fx.bravo), {
            color: fx.bravo.color, fontSize: fx.bravo.size, letterSpacing: fx.bravo.spacing || 0,
            textShadowColor: fx.bravo.shadow || 'transparent', textShadowOffset: fx.bravo.shadow ? { width: 3, height: 3 } : { width: 0, height: 0 },
            ...(fx.bravo.upper ? { textTransform: 'uppercase' } : {}),
          }]}>{title}</Text>
          <Text style={[st.bravoSub, font(fx.sub), { color: fx.sub.color, fontSize: fx.sub.size }]}>{sub}</Text>
        </Animated.View>
      </Animated.View>
    );
  }
  if (type === 'gold') {
    const scale = p.interpolate({ inputRange: [0, 0.22, 0.4, 0.75, 1], outputRange: [0.2, 1.35, 1, 1, 0.5] });
    const y = p.interpolate({ inputRange: [0, 0.75, 1], outputRange: [0, 0, 160] });
    const spin = p.interpolate({ inputRange: [0, 0.22, 0.32, 0.42, 1], outputRange: ['-20deg', '12deg', '-8deg', '0deg', '0deg'] });
    const fade = p.interpolate({ inputRange: [0, 0.08, 0.8, 1], outputRange: [0, 1, 1, 0] });
    return (
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, st.center]}>
        {RAYS.map((a, i) => {
          const d = p.interpolate({ inputRange: [0.15, 0.6], outputRange: [10, 85], extrapolate: 'clamp' });
          const o = p.interpolate({ inputRange: [0.15, 0.3, 0.65], outputRange: [0, 1, 0], extrapolate: 'clamp' });
          return (
            <Animated.Text key={i} style={[st.spark, sparkStyle, { opacity: o, transform: [
              { translateX: Animated.multiply(d, Math.cos(a)) }, { translateY: Animated.multiply(d, Math.sin(a)) }] }]}>
              {glyph(i)}
            </Animated.Text>
          );
        })}
        <Animated.View style={{ opacity: fade, transform: [{ translateY: y }, { scale }, { rotate: spin }] }}>
          <GoldEgg size={110} line={line} />
        </Animated.View>
      </View>
    );
  }
  // Bad egg: an intact capsule shakes, cracks, then tumbles down and fades.
  const shake = p.interpolate({ inputRange: [0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.45], outputRange: [0, -10, 10, -8, 8, -4, 0], extrapolate: 'clamp' });
  const appear = p.interpolate({ inputRange: [0, 0.06], outputRange: [0, 1], extrapolate: 'clamp' });
  const whole = p.interpolate({ inputRange: [0.44, 0.46], outputRange: [1, 0], extrapolate: 'clamp' });
  const cracked = p.interpolate({ inputRange: [0.44, 0.46, 0.85, 1], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' });
  const fall = p.interpolate({ inputRange: [0.5, 1], outputRange: [0, 150], extrapolate: 'clamp' });
  const tilt = p.interpolate({ inputRange: [0.5, 1], outputRange: ['0deg', '28deg'], extrapolate: 'clamp' });
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, st.center]}>
      <Animated.View style={{ opacity: Animated.multiply(appear, whole), transform: [{ translateX: shake }] }}>
        <BadEgg size={110} color={color} line={fx.badLine || line} shell={fx.badShell} sw={fx.badSw} whole />
      </Animated.View>
      <Animated.View style={[st.over, { opacity: cracked, transform: [{ translateY: fall }, { rotate: tilt }] }]}>
        <BadEgg size={110} color={color} line={fx.badLine || line} shell={fx.badShell} sw={fx.badSw} />
      </Animated.View>
    </View>
  );
}

const st = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  over: { position: 'absolute' },
  spark: { position: 'absolute', fontWeight: '900' },
  rareBg: { backgroundColor: 'rgba(255, 250, 240, 0.88)', borderRadius: 20 },
  ray: { position: 'absolute' },
  bravo: { textShadowRadius: 0, textAlign: 'center' },
  bravoSub: { marginTop: 4, textAlign: 'center', paddingHorizontal: 16 },
});

export default memo(EggFx);
