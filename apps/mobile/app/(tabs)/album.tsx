import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ClockCounterClockwise } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { NOW_TONE, Screen } from '@/components/Screen';
import { DotSays } from '@/components/TimeDot';
import { useAlbum, type AlbumItem } from '@/lib/album';
import { c, f, radius } from '@/theme/app';

// My album, as the web's (app/library): the pictures developed on this phone by day, newest first ("Today",
// "Yesterday", then the date), the count by the title, the dot's line. A picture opens full screen.
const t = NOW_TONE;

function byDay(items: AlbumItem[]): [string, AlbumItem[]][] {
  const out = new Map<string, AlbumItem[]>();
  const now = new Date();
  const key = (d: Date) => d.toDateString();
  const yesterday = new Date(now.getTime() - 86_400_000);
  for (const it of items) {
    const d = new Date(it.at);
    const label = key(d) === key(now) ? 'Today' : key(d) === key(yesterday) ? 'Yesterday' : d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
    out.set(label, [...(out.get(label) ?? []), it]);
  }
  return [...out];
}

export default function Album() {
  const items = useAlbum();
  const { width } = useWindowDimensions();
  const w = (width - 32 - 10) / 2;
  return (
    <Screen title="My album" count={items.length || undefined}>
      <View style={{ marginBottom: 16 }}>
        <DotSays side="right">Everything you develop is kept here. Tap one to save it or share it.</DotSays>
      </View>
      {items.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyTitle}>No prints yet</Text>
          <Text style={s.emptyLine}>Everything you develop lands here.</Text>
          <Pressable onPress={() => router.navigate('/')} style={s.cta} accessibilityRole="button">
            <ClockCounterClockwise size={20} color={c.text.onAccent} />
            <Text style={s.ctaText}>Open the timeline</Text>
          </Pressable>
        </View>
      ) : (
        byDay(items).map(([day, list]) => (
          <View key={day} style={{ marginBottom: 20 }}>
            <Text style={s.day}>{day}</Text>
            <View style={s.grid}>
              {list.map((it) => (
                <Pressable key={it.id} onPress={() => router.push({ pathname: '/picture/[id]', params: { id: it.id } })} style={{ width: w }} accessibilityRole="button" accessibilityLabel={`${it.eraName}, ${it.label}`}>
                  <Image source={{ uri: it.uri }} style={[s.pic, { width: w, height: w * 1.25 }]} contentFit="cover" />
                  <Text style={s.year}>{it.label}</Text>
                  <Text style={s.name} numberOfLines={1}>
                    {it.eraName}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  empty: { borderRadius: radius.xl, backgroundColor: t.panel, padding: 24, gap: 8, alignItems: 'center' },
  emptyTitle: { fontFamily: f.medium, fontSize: 18, color: t.ink },
  emptyLine: { fontFamily: f.regular, fontSize: 14, lineHeight: 20, color: t.muted, textAlign: 'center' },
  // 24 px of padding is more than the card's 18 px corner: a square-ish inner corner is allowed, the scale's md reads best
  cta: { marginTop: 8, height: 48, borderRadius: radius.md, backgroundColor: t.cta, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20 },
  ctaText: { fontFamily: f.semibold, fontSize: 16, color: c.text.onAccent },
  day: { fontFamily: f.semibold, fontSize: 13, color: t.muted, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, rowGap: 16 },
  pic: { borderRadius: radius.lg, backgroundColor: t.panel },
  year: { fontFamily: f.mono, fontSize: 12, color: t.muted, marginTop: 6 },
  name: { fontFamily: f.semibold, fontSize: 14, color: t.ink },
});
