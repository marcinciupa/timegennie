import { useEffect, useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import type { Tone } from '@/lib/tone';
import { f, titleFuture } from '@/theme/app';
import { DotSpot, useDotHere } from './TimeDot';

// The name across time, as the web's Logo (apps/app/src/components/Logo.tsx): "Time" in the past's serif italic,
// "Gennie" in the future's face, and between them the red dot of Now, fixed whatever the screen's tone: the dot's
// home. When the dot stands elsewhere (on the axis, in a line) its place in the logo closes up, so the name reads as
// one word, and opens again when the dot comes home (the web's .tdot-logo, 03.12.2026).
export function Logo({ tone, size = 30 }: { tone: Tone; size?: number }) {
  const id = useId();
  const home = useDotHere(id);
  const dot = size * 0.17;
  const ring = size * 0.07;
  const open = dot + 2 * ring + 2 * size * 0.09;
  const closed = size * 0.09;
  const reduced = useReducedMotion();
  const w = useSharedValue(home ? open : closed);
  useEffect(() => {
    w.value = reduced ? (home ? open : closed) : withTiming(home ? open : closed, { duration: 280 });
  }, [home, open, closed, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  const gap = useAnimatedStyle(() => ({ width: w.value }));
  return (
    <View style={s.row} accessibilityRole="header" accessibilityLabel="TimeGennie">
      <Text style={[s.time, { color: tone.ink, fontSize: size, lineHeight: size * 1.15 }]}>Time</Text>
      <Animated.View style={[{ marginTop: size * 0.05, height: dot + 2 * ring, alignItems: 'center', justifyContent: 'center', overflow: 'visible' }, gap]}>
        <DotSpot id={id} rank={0} color="#FF5F45" size={dot} ring={ring} lean={false} />
      </Animated.View>
      <Text style={[s.gennie, { color: tone.ink, fontSize: size, lineHeight: size * 1.15 }]}>Gennie</Text>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  time: { fontFamily: f.titleItalic },
  gennie: { fontFamily: titleFuture },
});
