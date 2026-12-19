import { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Ellipse, G } from 'react-native-svg';
import { GoldCapsule } from './BadEgg';

const INK = '#1b1f3b';

// Little capsules scattered in the background.
const DOTS = [[46, 105, 15, '#e8322b'], [318, 95, 11, '#2bb3a3'], [70, 178, 8, '#ffffff'], [296, 172, 13, '#e84a9b'], [26, 150, 6, '#7f77dd'], [338, 138, 7, '#ffffff']];

function Capsule({ size, color }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Ellipse cx={50} cy={92} rx={30} ry={4} fill={INK} opacity={0.15} />
      <Path d="M10 50 A40 40 0 0 1 90 50 Z" fill={color} stroke={INK} strokeWidth={4} />
      <Path d="M10 50 A40 40 0 0 0 90 50 Z" fill="#fffaf0" stroke={INK} strokeWidth={4} />
      <Ellipse cx={32} cy={30} rx={10} ry={5} fill="#fff" opacity={0.7} transform="rotate(-30 32 30)" />
    </Svg>
  );
}

// The picture people share: a 4:5 card (captured at 1080x1350) showing what they got.
const ShareCard = forwardRef(function ShareCard({ item, L, catName, catColor, name, hook, date }, ref) {
  const rare = !!item?.hot;
  return (
    <View ref={ref} collapsable={false} style={st.card}>
      <Svg width={360} height={450} style={StyleSheet.absoluteFill}>
        {DOTS.map(([x, y, r, c], i) => (
          <G key={i}>
            <Circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={2} />
            <Path d={`M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z`} fill="#fffaf0" stroke={INK} strokeWidth={2} />
          </G>
        ))}
      </Svg>
      <View style={st.top}>
        <Text style={st.brand}>CURIOSITY CAPSULE</Text>
        <Text style={st.date}>{date}</Text>
      </View>
      <View style={st.hero}>
        {rare ? <GoldCapsule size={150} /> : <Capsule size={140} color={catColor} />}
      </View>
      <View style={st.paper}>
        <View style={st.tags}>
          {rare && <Text style={[st.tag, st.rareTag]}>{L.rareBadge}</Text>}
          <Text style={[st.tag, { backgroundColor: catColor, color: '#fff' }]}>{catName}</Text>
        </View>
        <Text style={st.title} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.6}>{name}</Text>
        <Text style={st.hook} numberOfLines={3}>{hook}</Text>
      </View>
      <Text style={st.footer}>{L.shareFooter}</Text>
    </View>
  );
});

const st = StyleSheet.create({
  card: { width: 360, height: 450, backgroundColor: '#ffd23f', borderRadius: 28, borderWidth: 4, borderColor: INK, padding: 20, overflow: 'hidden' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 13, fontWeight: '900', letterSpacing: 2, color: INK },
  date: { fontSize: 12, fontWeight: '700', color: INK, opacity: 0.7 },
  hero: { alignItems: 'center', justifyContent: 'center', height: 165 },
  paper: { backgroundColor: '#fffaf0', borderWidth: 3, borderColor: INK, borderRadius: 20, padding: 16,
    shadowColor: INK, shadowOffset: { width: 6, height: 6 }, shadowOpacity: 1, shadowRadius: 0, elevation: 6 },
  tags: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  tag: { fontSize: 12, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  rareTag: { backgroundColor: '#f5b301', color: INK },
  title: { fontSize: 30, fontWeight: '900', color: INK, letterSpacing: -0.5, lineHeight: 33 },
  hook: { fontSize: 14, color: INK, marginTop: 6, lineHeight: 19 },
  footer: { position: 'absolute', bottom: 16, left: 0, right: 0, textAlign: 'center', fontSize: 13, fontWeight: '800', color: INK },
});

export default ShareCard;
