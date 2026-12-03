import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, NOW_TONE } from '@/components/Screen';
import { DotSays } from '@/components/TimeDot';
import { c, f, radius } from '@/theme/app';

// A link into the app that leads nowhere (a deep link to a stop or a picture that is gone): the web's 404
// (apps/app/src/app/not-found.tsx, components/ErrorScene.tsx) on the phone. The code stands like a year over a stretch
// of the timeline's axis, the dot says it in the past's voice, and two ways out.
const t = NOW_TONE;

export default function NotFound() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top }]}>
      <Header tone={t} />
      <View style={s.body}>
        <Text style={s.code} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          404
        </Text>
        <View style={s.axis} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={s.hair} />
          {Array.from({ length: 13 }, (_, i) => (
            <View key={i} style={[s.tick, { left: `${(i / 12) * 100}%`, top: i % 4 === 0 ? 0 : 3, height: i % 4 === 0 ? 12 : 6, opacity: i === 0 || i === 12 ? 0.3 : 1 }]} />
          ))}
        </View>
        <Text style={s.title} accessibilityRole="header">
          Page not found
        </Text>
        <DotSays tense="past" mood="hmm" style={s.line}>
          This page got lost somewhere around the year 404. Let&apos;s get you back to now.
        </DotSays>
        <View style={s.buttons}>
          <Pressable onPress={() => router.replace('/')} style={[s.btn, { backgroundColor: t.cta }]} accessibilityRole="button">
            <Text style={[s.btnText, { color: c.text.onAccent }]}>Open the timeline</Text>
          </Pressable>
          <Pressable onPress={() => router.replace('/exhibition')} style={[s.btn, { backgroundColor: t.raised }]} accessibilityRole="button">
            <Text style={[s.btnText, { color: t.ink }]}>See the Exhibition</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: t.bg },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingBottom: 48 },
  code: { fontFamily: f.titleItalic, fontSize: 112, lineHeight: 120, color: t.ink, opacity: 0.9 },
  axis: { width: '80%', maxWidth: 384, height: 12, marginTop: 12 },
  hair: { position: 'absolute', left: 0, right: 0, top: 5.5, height: 1, backgroundColor: t.lineStrong, opacity: 0.8 },
  tick: { position: 'absolute', width: 1, backgroundColor: t.lineStrong },
  title: { marginTop: 32, fontFamily: f.title, fontSize: 32, lineHeight: 37, color: t.ink, textAlign: 'center' },
  line: { marginTop: 20 },
  buttons: { marginTop: 32, gap: 12, alignSelf: 'stretch', alignItems: 'center' },
  btn: { minHeight: 48, minWidth: 220, paddingHorizontal: 24, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: f.semibold, fontSize: 16 },
});
