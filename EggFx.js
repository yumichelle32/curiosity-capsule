import { memo } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import BadEgg, { GoldEgg } from './BadEgg';

const RAYS = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);

// Little animation shown over the capsule card when it becomes a golden egg or a bad egg.
// `p` runs from 0 to 1; the parent starts it and clears `type` when it ends.
function EggFx({ type, p, color, line, title, sub }) {
  if (!type) return null;
  if (type === 'rare') {
    // A trending ("rare") capsule: gold rays spin out behind a bouncing "Bravo!".
    const show = p.interpolate({ inputRange: [0, 0.08, 0.82, 1], outputRange: [0, 1, 1, 0] });
    const pop = p.interpolate({ inputRange: [0, 0.15, 0.25, 0.32, 1], outputRange: [0.3, 1.25, 0.92, 1, 1] });
    const turn = p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '70deg'] });
    const rayLen = p.interpolate({ inputRange: [0, 0.3], outputRange: [0.2, 1], extrapolate: 'clamp' });
    return (
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, st.center, st.rareBg, { opacity: show }]}>
        <Animated.View style={[st.center, st.over, { transform: [{ rotate: turn }, { scale: rayLen }] }]}>
          {Array.from({ length: 12 }, (_, i) => (
            <View key={i} style={[st.ray, { transform: [{ rotate: `${i * 30}deg` }, { translateY: -95 }] }]} />
          ))}
        </Animated.View>
        {RAYS.map((a, i) => {
          const d = p.interpolate({ inputRange: [0.1, 0.55], outputRange: [20, 130], extrapolate: 'clamp' });
          const o = p.interpolate({ inputRange: [0.1, 0.25, 0.6], outputRange: [0, 1, 0], extrapolate: 'clamp' });
          return (
            <Animated.Text key={i} style={[st.spark, { opacity: o, transform: [
              { translateX: Animated.multiply(d, Math.cos(a)) }, { translateY: Animated.multiply(d, Math.sin(a) * 0.7) }] }]}>
              {i % 2 ? '✦' : '★'}
            </Animated.Text>
          );
        })}
        <Animated.View style={[st.center, { transform: [{ scale: pop }] }]}>
          <Text style={st.bravo}>{title}</Text>
          <Text style={st.bravoSub}>{sub}</Text>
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
            <Animated.Text key={i} style={[st.spark, { opacity: o, transform: [
              { translateX: Animated.multiply(d, Math.cos(a)) }, { translateY: Animated.multiply(d, Math.sin(a)) }] }]}>
              {i % 2 ? '✦' : '★'}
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
        <BadEgg size={110} color={color} line={line} whole />
      </Animated.View>
      <Animated.View style={[st.over, { opacity: cracked, transform: [{ translateY: fall }, { rotate: tilt }] }]}>
        <BadEgg size={110} color={color} line={line} />
      </Animated.View>
    </View>
  );
}

const st = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  over: { position: 'absolute' },
  spark: { position: 'absolute', fontSize: 22, color: '#f5b301', fontWeight: '900' },
  rareBg: { backgroundColor: 'rgba(255, 250, 240, 0.88)', borderRadius: 20 },
  ray: { position: 'absolute', width: 14, height: 70, borderRadius: 7, backgroundColor: '#ffd84d', opacity: 0.7 },
  bravo: { fontSize: 54, fontWeight: '900', color: '#e8322b', letterSpacing: -1, textShadowColor: '#f5b301', textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 0 },
  bravoSub: { fontSize: 20, fontWeight: '800', color: '#1b1f3b', marginTop: 4, textAlign: 'center' },
});

export default memo(EggFx);
