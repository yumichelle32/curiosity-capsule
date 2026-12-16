import { useEffect, useState } from 'react';
import { Linking, Modal, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Plays a TikTok video inside the app with TikTok's official embed player.
const idOf = (url) => (url.match(/\/video\/(\d+)/) || [])[1];

// Some videos can't be played outside TikTok (creator, region or music-rights settings).
// This watches the embedded player and reports when it shows "unavailable".
const WATCH_UNAVAILABLE = `
  (function () {
    var n = 0;
    var t = setInterval(function () {
      n++;
      var txt = (document.body && document.body.innerText) || '';
      if (/currently unavailable|isn't available|not available/i.test(txt)) {
        clearInterval(t);
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage('unavailable');
      }
      if (n > 40) clearInterval(t);
    }, 250);
  })();
  true;
`;

let WebView = null;
if (Platform.OS !== 'web') WebView = require('react-native-webview').WebView;

export default function VideoPlayer({ topic, lang, onClose, onSearch }) {
  const [i, setI] = useState(0);
  const [dead, setDead] = useState([]);
  const { width, height } = useWindowDimensions();
  useEffect(() => { setI(0); setDead([]); }, [topic]);
  if (!topic) return null;
  const list = topic.videos || [];
  const url = list[i];
  const id = url && idOf(url);
  const zh = lang === 'zh';
  const w = Math.min(width - 24, (height - 220) * (9 / 16));
  // Skip to the next video that hasn't failed; if every one failed, hand over to TikTok search.
  const skip = () => {
    const failed = [...dead, i];
    setDead(failed);
    const next = list.findIndex((_, k) => !failed.includes(k));
    if (next >= 0) setI(next);
    else onSearch();
  };
  const openInTikTok = async () => {
    try { await Linking.openURL(`snssdk1233://aweme/detail/${id}`); } catch (e) { Linking.openURL(url).catch(() => {}); }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <SafeAreaView style={st.wrap}>
        <View style={st.top}>
          <Text style={st.title} numberOfLines={1}>{zh ? topic.zh : topic.en}</Text>
          <Pressable onPress={onClose} style={st.close} accessibilityRole="button" accessibilityLabel="Close">
            <Text style={st.closeT}>✕</Text>
          </Pressable>
        </View>
        <View style={[st.player, { width: w, height: w * (16 / 9) }]}>
          {WebView && id ? (
            <WebView
              key={id}
              source={{ uri: `https://www.tiktok.com/player/v1/${id}?autoplay=1&loop=1&rel=0&music_info=1&description=1` }}
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              style={{ backgroundColor: '#000' }}
              injectedJavaScript={WATCH_UNAVAILABLE}
              onMessage={(e) => e.nativeEvent.data === 'unavailable' && skip()}
              // Taps on links inside the player go to the TikTok app or browser, not inside this view.
              onShouldStartLoadWithRequest={(r) => r.url.includes('/player/') || r.url === 'about:blank' || (Linking.openURL(r.url).catch(() => {}), false)}
            />
          ) : (
            <Pressable onPress={() => Linking.openURL(url)} style={st.webFallback}>
              <Text style={st.btnT}>{zh ? '在 TikTok 打开 ▶' : 'Open on TikTok ▶'}</Text>
            </Pressable>
          )}
        </View>
        <View style={st.row}>
          {list.length > 1 && (
            <Pressable onPress={() => setI((i + 1) % list.length)} style={st.btn}>
              <Text style={st.btnT}>{zh ? `下一个 (${i + 1}/${list.length})` : `Next (${i + 1}/${list.length})`}</Text>
            </Pressable>
          )}
          <Pressable onPress={openInTikTok} style={st.btn}>
            <Text style={st.btnT}>{zh ? '在 TikTok App 打开' : 'Open in TikTok'}</Text>
          </Pressable>
          <Pressable onPress={onSearch} style={st.btn}>
            <Text style={st.btnT}>{zh ? '搜更多' : 'More like this'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0b0d1a', alignItems: 'center' },
  top: { width: '100%', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 12 },
  title: { flex: 1, color: '#fff', fontSize: 20, fontWeight: '800' },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#ffffff22', alignItems: 'center', justifyContent: 'center' },
  closeT: { color: '#fff', fontSize: 20, fontWeight: '700' },
  player: { backgroundColor: '#000', borderRadius: 16, overflow: 'hidden' },
  webFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, padding: 14 },
  btn: { borderWidth: 2, borderColor: '#ffffff55', borderRadius: 14, minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
  btnT: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
