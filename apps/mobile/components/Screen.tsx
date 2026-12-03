import { BlurView } from 'expo-blur';
import { Platform, ScrollView, StyleSheet, Text, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PAGE, alpha, type Tone } from '@/lib/tone';
import { f } from '@/theme/app';
import { Logo } from './Logo';
import { MomentsChip } from './MomentsChip';
import { PoweredByDeapi } from './PoweredByDeapi';
import { PromoBell } from './PromoBell';

// The other tabs, as the web's pages off the timeline: the darkroom as it is (PAGE), a sticky header (64, blurred,
// with a 1 px line) holding the logo, the campaign's bell and the Moments; a serif title with its line; the content;
// and "Powered by deAPI" at the end (family rule). Only the Timeline travels in tone.
export const NOW_TONE = PAGE;

export function Header({ tone, onGo }: { tone: Tone; onGo?: (href: string) => void }) {
  return (
    <View style={[s.header, { borderBottomColor: alpha(tone.line, 0.7) }]}>
      <Logo tone={tone} />
      <View style={s.right}>
        <PromoBell tone={tone} onGo={onGo} />
        <MomentsChip tone={tone} />
      </View>
    </View>
  );
}

export function Screen({ title, line, count, children, ...rest }: { title: string; line?: string; count?: number; children: React.ReactNode } & ScrollViewProps) {
  const insets = useSafeAreaInsets();
  const t = PAGE;
  return (
    <View style={[s.screen, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 64, paddingBottom: 12 }} scrollIndicatorInsets={{ top: insets.top + 64 }} {...rest}>
        <Titles title={title} line={line} count={count} />
        <View style={s.body}>{children}</View>
        <PoweredByDeapi tone={t} />
      </ScrollView>
      <StickyHeader />
    </View>
  );
}

export function Titles({ title, line, count }: { title: string; line?: string; count?: number }) {
  return (
    <View style={s.titles}>
      <Text style={[s.title, { color: PAGE.ink }]}>
        {title}
        {count ? <Text style={[s.count, { color: PAGE.muted }]}>  {count}</Text> : null}
      </Text>
      {line && <Text style={[s.line, { color: PAGE.muted }]}>{line}</Text>}
    </View>
  );
}

/** The header over the scroller: translucent and blurred, as the web's sticky header. */
export function StickyHeader() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.sticky, { paddingTop: insets.top }]}>
      <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      {/* Android draws expo-blur's blur only weakly: there the header's paper is nearly opaque, so text under it never shows */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: alpha(PAGE.bg, Platform.OS === 'android' ? 0.97 : 0.8) }]} />
      <Header tone={PAGE} />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  sticky: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titles: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16, gap: 6 },
  title: { fontFamily: f.title, fontSize: 36, lineHeight: 40 },
  count: { fontFamily: f.mono, fontSize: 16 },
  line: { fontFamily: f.regular, fontSize: 15, lineHeight: 21 },
  body: { paddingHorizontal: 16 },
});
