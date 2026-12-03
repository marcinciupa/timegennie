import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bell } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loadTimeline, media, type Promo } from '@/lib/api';
import { r, type Tone } from '@/lib/tone';
import { f, radius } from '@/theme/app';

// The campaign on stage in the header's bell, as on the web's phone header (components/PromoBell.tsx): a dot in the
// campaign's light color until it has been opened once; a tap opens its card under the header in the campaign's own
// colors: the name, what is going on, three examples and one way in. On every tab (family rule: a season is promoted).
const SEEN = 'timegennie.promo.seen';

export function PromoBell({ tone, onGo }: { tone: Tone; onGo?: (href: string) => void }) {
  const [promo, setPromo] = useState<Promo | null>(null);
  const [fresh, setFresh] = useState(false);
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    loadTimeline().then(
      async (d) => {
        setPromo(d.promo);
        if (d.promo) setFresh((await AsyncStorage.getItem(SEEN).catch(() => null)) !== d.promo.name);
      },
      () => {},
    );
  }, []);
  if (!promo) return null;
  const show = () => {
    setOpen(true);
    if (fresh) {
      setFresh(false);
      AsyncStorage.setItem(SEEN, promo.name).catch(() => {});
    }
  };
  const go = (href: string) => {
    setOpen(false);
    if (onGo) return onGo(href);
    const q = new URLSearchParams(href.split('?')[1] ?? '');
    router.navigate({ pathname: '/', params: { stop: q.get('stop') ?? '', preset: q.get('preset') ?? '', fx: q.get('fx') ?? '', at: String(Date.now()) } });
  };
  const outer = r(radius.lg, tone);
  return (
    <>
      <Pressable onPress={show} hitSlop={6} style={[s.bell, { backgroundColor: tone.raised, borderRadius: r(radius.md, tone) }]} accessibilityRole="button" accessibilityLabel={fresh ? `What's new: ${promo.name}, not seen yet` : "What's new"}>
        <Bell size={18} color={tone.ink} weight="bold" />
        {fresh && <View style={[s.dot, { backgroundColor: promo.light }]} />}
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <Pressable style={s.away} onPress={() => setOpen(false)} accessibilityLabel="Close" />
        <LinearGradient colors={[promo.dark, promo.dark2, promo.dark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[s.card, { top: insets.top + 64, borderRadius: outer }]}>
          <Text style={[s.name, { color: promo.light }]}>{promo.name}</Text>
          <Text style={[s.about, { color: promo.ink }]}>{promo.about}</Text>
          <View style={s.examples}>
            {promo.examples.map((x) => (
              <Pressable key={x.after} onPress={() => go(x.href)} style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={`${promo.word} ${x.label}: try it on my photo`}>
                <Image source={{ uri: media(x.after) }} style={[s.pic, { borderRadius: Math.max(2, outer - 16) }]} contentFit="cover" />
                <View style={s.year}>
                  <Text style={s.yearText}>{x.label}</Text>
                </View>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={() => go(promo.href)} style={[s.cta, { backgroundColor: promo.light }]} accessibilityRole="button">
            <Text style={[s.ctaText, { color: promo.dark }]}>Try it on my photo</Text>
          </Pressable>
        </LinearGradient>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  bell: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', right: 6, top: 6, width: 8, height: 8, borderRadius: 4 },
  away: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.4)' },
  card: { position: 'absolute', left: 12, right: 12, padding: 16, gap: 8 },
  name: { fontFamily: f.titleItalic, fontSize: 28, lineHeight: 32 },
  about: { fontFamily: f.regular, fontSize: 14, lineHeight: 20 },
  examples: { flexDirection: 'row', gap: 8, marginTop: 4 },
  pic: { width: '100%', aspectRatio: 4 / 5 },
  year: { position: 'absolute', right: 4, top: 4, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 3, paddingHorizontal: 4 },
  yearText: { fontFamily: f.mono, fontSize: 10, color: '#FFFFFF' },
  cta: { marginTop: 4, height: 44, borderRadius: 22, alignSelf: 'flex-start', paddingHorizontal: 20, justifyContent: 'center' },
  ctaText: { fontFamily: f.bold, fontSize: 13 },
});
