import { Image } from 'expo-image';
import { X } from 'phosphor-react-native';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SideDrawer } from './SideDrawer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { media, type Example } from '@/lib/api';
import { r, type Tone } from '@/lib/tone';
import { f, radius } from '@/theme/app';
import { formatLabel, type Stop } from './stops';

// The era's examples on our sample people, as the web's EraExamples (the right-hand drawer on a phone): the chosen
// preset's example marked in the accent and scrolled into view; a tap opens it large, swipe for the others (n / total).
// Examples keep their own 4:5 (Marcin: examples stay in their original proportions). A drawer from the right (the web's
// phone Examples), over the photo only: the presets and the timeline stay in reach.
const caption = (stop: Stop, x: Example) => (stop.id === 'now' && x.from !== undefined ? `${x.who}, ${x.from}, shown at ${x.age}` : `${x.who}, age ${x.age}`);

export function ExamplesSheet({ stop, presetId, open, onClose, tone }: { stop: Stop; presetId: string; open: boolean; onClose: () => void; tone: Tone }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const list = stop.context.examples;
  const linked = list.findIndex((x) => x.preset === presetId);
  const [big, setBig] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const scroller = useRef<ScrollView>(null);
  const tiles = useRef<number[]>([]);
  useEffect(() => setBig(null), [stop.id]);
  useEffect(() => {
    if (!open || linked < 0) return;
    const t = setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, (tiles.current[linked] ?? 0) - 16), animated: true }), 250);
    return () => clearTimeout(t);
  }, [open, linked]);
  const w = Math.min(width * 0.86, 360) - 32;
  return (
    <>
    <SideDrawer side="right" open={open} onClose={onClose} tone={tone} label={`Examples of ${stop.name}`}>
        <View style={s.top}>
          <Text style={[s.title, { color: tone.ink }]}>{stop.name}</Text>
          <Pressable onPress={onClose} style={s.close} accessibilityRole="button" accessibilityLabel="Close">
            <X size={18} color={tone.muted} />
          </Pressable>
        </View>
        {list.length === 0 ? (
          <Text style={[s.empty, { color: tone.muted }]}>
            {stop.id === 'now' ? 'Pick a time on the timeline, or an age to show, to see it on our sample people.' : `No example of ${stop.name.toLowerCase()} yet. Try it on one of our sample people.`}
          </Text>
        ) : (
          <ScrollView ref={scroller} contentContainerStyle={s.grid}>
            {list.map((x, i) => (
              <Pressable
                key={x.src}
                onLayout={(e) => (tiles.current[i] = e.nativeEvent.layout.y)}
                onPress={() => {
                  setAt(i);
                  setBig(i);
                }}
                style={{ width: w }}
                accessibilityRole="imagebutton"
                accessibilityLabel={`Open ${stop.name} on ${x.who} large`}
              >
                <Image source={{ uri: media(x.src) }} placeholder={x.thumb ? { uri: media(x.thumb) } : undefined} style={[s.pic, { width: w, height: w * 1.25, borderRadius: Math.max(2, r(radius.xl, tone) - 16), borderColor: i === linked ? tone.cta : 'transparent' }]} contentFit="cover" />
                <Text style={[s.cap, { color: i === linked ? tone.cta : tone.muted }, i === linked && { fontFamily: f.semibold }]} numberOfLines={1}>
                  {caption(stop, x)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
    </SideDrawer>
    <Modal visible={big !== null} transparent animationType="fade" onRequestClose={() => setBig(null)} statusBarTranslucent>
      {big !== null && (
        <View style={s.lightbox}>
          <FlatList
            data={list}
            horizontal
            pagingEnabled
            initialScrollIndex={big}
            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
            onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
            keyExtractor={(x) => x.src}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={{ width, height, alignItems: 'center', justifyContent: 'center', paddingTop: insets.top + 56, paddingBottom: insets.bottom + 90 }}>
                <Image source={{ uri: media(item.src) }} style={{ width: width - 32, flex: 1 }} contentFit="contain" accessibilityLabel={`${stop.name} on ${item.who}`} />
              </View>
            )}
          />
          <View pointerEvents="none" style={[s.bigCap, { bottom: insets.bottom + 24 }]}>
            <Text style={s.bigName}>{stop.name}</Text>
            <Text style={s.bigLine}>
              {formatLabel(stop.label)}, {list[at] ? caption(stop, list[at]) : ''}
              {list.length > 1 ? `  (${at + 1} / ${list.length})` : ''}
            </Text>
          </View>
          <Pressable onPress={() => setBig(null)} style={[s.bigClose, { top: insets.top + 8 }]} accessibilityRole="button" accessibilityLabel="Close">
            <X size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      )}
    </Modal>
    </>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  title: { fontFamily: f.titleItalic, fontSize: 22, flex: 1 },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  empty: { fontFamily: f.regular, fontSize: 13, lineHeight: 19, paddingBottom: 16 },
  grid: { gap: 14, paddingBottom: 8 },
  pic: { borderWidth: 2 },
  cap: { fontFamily: f.regular, fontSize: 11, marginTop: 4 },
  lightbox: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.92)' },
  bigCap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  bigName: { fontFamily: f.titleItalic, fontSize: 18, color: '#FFFFFF' },
  bigLine: { fontFamily: f.mono, fontSize: 12, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginTop: 2 },
  bigClose: { position: 'absolute', right: 12, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
});
