import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PoweredByDeapi } from '@/components/PoweredByDeapi';
import { NOW_TONE, StickyHeader, Titles } from '@/components/Screen';
import { DotSays } from '@/components/TimeDot';
import { loadTimeline, media, type Example, type Timeline } from '@/lib/api';
import { f, radius } from '@/theme/app';

// The Exhibition: our sample people through time, every era's curated examples in the timeline's order. A picture
// opens the Timeline at its stop with its preset picked.
type Item = Example & { stop: string; stopName: string; label: string };
const t = NOW_TONE;

export default function Exhibition() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [data, setData] = useState<Timeline | null>(null);
  useEffect(() => void loadTimeline().then(setData, () => {}), []);
  const items = useMemo<Item[]>(() => (data ? data.eras.flatMap((e) => e.context.examples.slice(0, 2).map((x) => ({ ...x, stop: e.id, stopName: e.name, label: e.label }))) : []), [data]);
  const w = (width - 16 * 2 - 10) / 2;
  return (
    <View style={s.screen}>
      <FlatList
        data={items}
        keyExtractor={(x) => x.src}
        numColumns={2}
        columnWrapperStyle={{ gap: 10, paddingHorizontal: 16 }}
        contentContainerStyle={{ gap: 16, paddingTop: insets.top + 64, paddingBottom: 12 }}
        scrollIndicatorInsets={{ top: insets.top + 64 }}
        ListHeaderComponent={
          <>
            <Titles title="Exhibition" />
            <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
              <DotSays side="right">Our sample people through time, from a cave wall to the far future. See one you like? Make your own.</DotSays>
            </View>
            {!data && <ActivityIndicator color={t.brand} style={{ marginTop: 40 }} />}
          </>
        }
        ListFooterComponent={<PoweredByDeapi tone={t} />}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.navigate({ pathname: '/', params: { stop: item.stop, preset: item.preset, at: String(Date.now()) } })} style={{ width: w }} accessibilityRole="button" accessibilityLabel={`${item.who} as ${item.stopName}, ${item.label}`}>
            <Image source={{ uri: media(item.src) }} placeholder={item.thumb ? { uri: media(item.thumb) } : undefined} style={[s.pic, { width: w, height: w * 1.25 }]} contentFit="cover" transition={150} recyclingKey={item.src} />
            <Text style={s.year}>{item.label}</Text>
            <Text style={s.name} numberOfLines={1}>
              {item.stopName}
            </Text>
            <Text style={s.who} numberOfLines={1}>
              {item.who}, {item.from}, shown at {item.age}
            </Text>
          </Pressable>
        )}
      />
      <StickyHeader />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.bg },
  pic: { borderRadius: radius.lg, backgroundColor: t.panel },
  year: { fontFamily: f.mono, fontSize: 12, color: t.muted, marginTop: 6 },
  name: { fontFamily: f.semibold, fontSize: 14, color: t.ink },
  who: { fontFamily: f.regular, fontSize: 12, color: t.muted },
});
