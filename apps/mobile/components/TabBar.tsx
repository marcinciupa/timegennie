import { Image } from 'expo-image';
import type { Tabs } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { media } from '@/lib/api';
import { signedIn, useAccount } from '@/lib/account';
import { tick } from '@/lib/haptics';
import { PAGE, alpha, r, useTimelineTone } from '@/lib/tone';
import { c, f, radius } from '@/theme/app';
import { TabGlyph, type Glyph } from './icons';

// The phone tab bar, as the web's (Header.tsx, the phone bar): five items 64 high (family rule), the web's order:
// Exhibition, Blog, the Timeline (the way in, in the middle), My album, Profile. The Timeline's tab stands on the
// playhead's lower arrow (Marcin, 01.12.2026): a pentagon pointing up in the playhead's color, from the timeline's lower
// edge down to the screen's bottom edge, in the middle of the screen like the playhead, so the timeline needs no lower
// arrow of its own; its icon and label sit level with the other tabs'. The active place sits in a 64 × 32 pill in the selection color. While the
// Timeline is open the bar wears its time tone; elsewhere the darkroom as it is.
// the Timeline's arrow: the playhead's lower pentagon grown to a tab, running down to the screen's bottom edge. Its
// shoulders sit on the bar's top edge (Marcin, 01.12.2026: the arrow's corners begin where the bar ends), so the point
// stands RISE px over the bar on the timeline (the room under its ticks), where the playhead's hairline runs into it
const ARROW_W = 56;
const RISE = 18;
const SHOULDER = RISE;
const TAB_H = 64;
type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
const TABS: Record<string, { label: string; glyph: Glyph }> = {
  exhibition: { label: 'Exhibition', glyph: 'exhibition' },
  blog: { label: 'Blog', glyph: 'blog' },
  index: { label: 'Timeline', glyph: 'timeline' },
  album: { label: 'My album', glyph: 'album' },
  profile: { label: 'Profile', glyph: 'profile' },
};

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { me } = useAccount();
  const live = useTimelineTone();
  const tone = state.routes[state.index]?.name === 'index' ? live : PAGE;
  // from over the bar (RISE) to the screen's bottom edge
  const arrowH = RISE + TAB_H + insets.bottom;
  return (
    <View style={[s.bar, { paddingBottom: insets.bottom, backgroundColor: alpha(tone.bg, 0.96), borderTopColor: alpha(tone.line, 0.7) }]}>
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const on = state.index === i;
        const way = route.name === 'index';
        const press = () => {
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) {
            tick();
            navigation.navigate(route.name);
          }
        };
        const account = route.name === 'profile';
        const label = account && !signedIn(me) ? 'Sign in' : tab.label;
        const ink = on ? c.select.ink : tone.muted;
        return (
          <Pressable key={route.key} onPress={press} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label}>
            {way && (
              <View pointerEvents="none" style={[s.arrow, { height: arrowH }]}>
                <Svg width={ARROW_W} height={arrowH}>
                  <Polygon points={`${ARROW_W / 2},0 ${ARROW_W},${SHOULDER} ${ARROW_W},${arrowH} 0,${arrowH} 0,${SHOULDER}`} fill={tone.brand} />
                </Svg>
              </View>
            )}
            {way ? (
              <View style={s.pill}>
                <TabGlyph name="timeline" size={22} color={c.text.onAccent} />
              </View>
            ) : (
              <View style={[s.pill, { borderRadius: r(radius.md, tone) }, on && { backgroundColor: c.select.bg }]}>
                {account ? <Face me={me} on={on} tone={tone} /> : <TabGlyph name={tab.glyph} size={22} color={ink} />}
              </View>
            )}
            <Text style={[s.label, { color: way ? c.text.onAccent : on ? tone.ink : tone.muted }, way && s.wayLabel]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Profile's face: the photo over the letter (a photo that fails leaves the letter); a guest gets an empty disc. */
function Face({ me, on, tone }: { me: ReturnType<typeof useAccount>['me']; on: boolean; tone: typeof PAGE }) {
  const [broken, setBroken] = useState(false);
  if (!signedIn(me)) return <View style={[s.face, { borderWidth: 1.5, borderColor: on ? c.select.ink : tone.muted }]} />;
  const letter = (me?.nickname || me?.email || '?').charAt(0).toUpperCase();
  return (
    <View style={[s.face, { backgroundColor: tone.raised, borderWidth: on ? 1.5 : 0, borderColor: c.select.ink }]}>
      <Text style={[s.letter, { color: tone.ink }]}>{letter}</Text>
      {me?.avatar && !broken && <Image source={{ uri: media(me.avatar) }} style={StyleSheet.absoluteFill} onError={() => setBroken(true)} />}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1 },
  tab: { flex: 1, height: TAB_H, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pill: { width: 64, height: 32, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: f.medium, fontSize: 11 },
  // the arrow's tip stands RISE px over the bar, on the timeline's lower edge where the playhead's own arrow was
  arrow: { position: 'absolute', top: -RISE, width: ARROW_W },
  // the way in's label in the semibold, on the arrow
  wayLabel: { fontFamily: f.semibold },
  face: { width: 24, height: 24, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  letter: { fontFamily: f.semibold, fontSize: 12 },
});
