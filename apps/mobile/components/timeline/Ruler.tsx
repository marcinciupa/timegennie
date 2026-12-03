import { forwardRef, memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, ScrollView, StyleSheet, View, useWindowDimensions, type GestureResponderEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import type { Timeline } from '@/lib/api';
import { settle, tick } from '@/lib/haptics';
import { alpha, type Tone } from '@/lib/tone';
import { NOW_AT } from '@/theme/app';
import { DotSpot } from '../TimeDot';
import { components } from '@/theme/components';
import { formatLabel, kindColor, type Stop } from './stops';

// The full-width timeline under the photo (the web's ruler): drag with inertia, it snaps to the nearest stop on release
// (snapToOffsets), a tick under the thumb for every stop passed, a double tap goes back to Now. The playhead stands in
// the middle (two pentagons pointing at the axis, joined by a hairline); the track moves. The past and the real future
// stand above the axis in ink; a stop from fiction hangs below it in its kind's quiet color (CLAUDE.md, "One timeline,
// no lanes"); Now keeps its own dot on the track. (No campaign marks: a campaign is an effect on every stop now.)
// The stops arrive spread already (the web's cluster rule, in the screen's stops memo). No band names on a phone.
// How wide the whole track is, in screens: it opens at 8 (Marcin, 01.12.2026: the ends of the timeline much closer to
// Now than the first 36), and a pinch spreads it out to 120 or draws it in to 3, around the stop under the playhead.
const SCREENS = 8;
const MIN_SCREENS = 3;
const MAX_SCREENS = 120;
const H = 96;
const AXIS = 52;
const BAND = components.timeline.bandHeight;
const TICK = components.timeline.tickMajor;

export type RulerHandle = { nudge: () => void };
type Props = { stops: Stop[]; bands: Timeline['bands']; index: number; onIndex: (i: number) => void; tone: Tone };

export const Ruler = memo(
  forwardRef<RulerHandle, Props>(function Ruler({ stops, bands, index, onIndex, tone }, handle) {
    const { width } = useWindowDimensions();
    const [screens, setScreens] = useState(SCREENS);
    const TW = width * screens;
    const ref = useRef<ScrollView>(null);
    const fromScroll = useRef(index);
    const px = useMemo(() => stops.map((s) => s.x * TW), [stops, TW]);
    const nowIndex = stops.findIndex((s) => s.id === 'now');
    const end = px[px.length - 1] ?? TW;
    // where the track opens: set once, never again from a render (a contentOffset that follows the index fights the
    // scroll events and loops)
    const [start] = useState(() => ({ x: px[index] ?? 0, y: 0 }));
    const bandBoxes = useMemo(() => {
      let x = 0;
      return bands.map((b) => {
        if (b.side === 'future' && x < NOW_AT * 100) x = NOW_AT * 100 + 1;
        const left = (x / 100) * TW;
        x += b.width;
        return { ...b, left, w: (b.width / 100) * TW };
      });
    }, [bands, TW]);

    // a jump from outside (the Exhibition, a campaign chip, a double tap): move the track there, without animation (an
    // animated scroll reports every stop it passes, and one of them would win)
    useEffect(() => {
      if (fromScroll.current === index) return;
      fromScroll.current = index;
      ref.current?.scrollTo({ x: px[index], animated: false });
    }, [index, px]);

    // the screen reader hears the stop once it settles (the web's live region)
    useEffect(() => {
      const t = setTimeout(() => {
        const st = stops[index];
        if (st) AccessibilityInfo.announceForAccessibility(`${formatLabel(st.label)}, ${st.name}`);
      }, 600);
      return () => clearTimeout(t);
    }, [index, stops]);

    // Develop waits for a time: the track sways once, so the eye goes to it (the web's ruler hint)
    const sway = useRef(new Animated.Value(0)).current;
    useImperativeHandle(handle, () => ({
      nudge: () => Animated.sequence([-18, 18, -10, 10, 0].map((v) => Animated.timing(sway, { toValue: v, duration: 110, useNativeDriver: true }))).start(),
    }));

    // ── pinch and unpinch: two fingers on the track change its width; the stop under the playhead stays there ──
    const pinch = useRef<{ d: number; base: number } | null>(null);
    const [pinching, setPinching] = useState(false);
    const frame = useRef<number | null>(null);
    const at = useRef(index);
    at.current = index;
    useLayoutEffect(() => {
      ref.current?.scrollTo({ x: px[at.current] ?? 0, animated: false });
    }, [TW]); // eslint-disable-line react-hooks/exhaustive-deps
    const dist = (e: GestureResponderEvent) => {
      const [a, b] = e.nativeEvent.touches;
      return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
    };
    const move = (e: GestureResponderEvent) => {
      if (e.nativeEvent.touches.length < 2) return;
      const d = dist(e);
      if (!pinch.current) {
        pinch.current = { d: Math.max(1, d), base: screens };
        setPinching(true);
        touch.current.last = 0;
        return;
      }
      const next = Math.min(MAX_SCREENS, Math.max(MIN_SCREENS, (pinch.current.base * d) / pinch.current.d));
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => setScreens(next));
    };
    const endPinch = (e: GestureResponderEvent) => {
      if (!pinch.current || e.nativeEvent.touches.length >= 2) return false;
      pinch.current = null;
      setPinching(false);
      settle();
      ref.current?.scrollTo({ x: px[at.current] ?? 0, animated: false });
      return true;
    };

    const nearest = (x: number) => {
      let lo = 0;
      let hi = px.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (px[mid] < x) lo = mid + 1;
        else hi = mid;
      }
      return lo > 0 && Math.abs(px[lo - 1] - x) < Math.abs(px[lo] - x) ? lo - 1 : lo;
    };
    const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (pinch.current) return;
      const i = nearest(e.nativeEvent.contentOffset.x);
      if (i !== fromScroll.current) {
        fromScroll.current = i;
        tick();
        onIndex(i);
      }
    };
    const goNow = () => {
      if (nowIndex >= 0 && nowIndex !== fromScroll.current) {
        settle();
        onIndex(nowIndex);
      }
    };
    // a double tap, read from the scroller's own touches (a gesture wrapper around it took the scroll away): two short
    // touches that barely move, within 300 ms
    const touch = useRef({ x: 0, t: 0, last: 0 });
    const down = (e: GestureResponderEvent) => (touch.current = { ...touch.current, x: e.nativeEvent.pageX, t: Date.now() });
    const up = (e: GestureResponderEvent) => {
      if (endPinch(e)) return;
      const now = Date.now();
      const tap = Math.abs(e.nativeEvent.pageX - touch.current.x) < 12 && now - touch.current.t < 250;
      if (!tap) return void (touch.current.last = 0);
      if (now - touch.current.last < 300) {
        touch.current.last = 0;
        goNow();
      } else touch.current.last = now;
    };
    const here = stops[index];

    return (
      <View
        style={[s.wrap, { borderTopColor: alpha(tone.line, 0.7), backgroundColor: tone.bg }]}
        accessibilityRole="adjustable"
        accessibilityLabel="The timeline. Swipe to travel in time, pinch to see more or less, double tap to go back to now."
        accessibilityValue={{ text: here ? `${formatLabel(here.label)}, ${here.name}` : '' }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onIndex(Math.min(stops.length - 1, Math.max(0, index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      >
        <Animated.View style={{ transform: [{ translateX: sway }] }}>
            <ScrollView
              ref={ref}
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToOffsets={px}
              decelerationRate="fast"
              scrollEventThrottle={16}
              onScroll={onScroll}
              onMomentumScrollEnd={settle}
              scrollEnabled={!pinching}
              onTouchStart={down}
              onTouchMove={move}
              onTouchEnd={up}
              onTouchCancel={up}
              contentOffset={start}
              contentContainerStyle={{ width: end + width, height: H }}
            >
              <Track stops={stops} px={px} nowX={nowIndex >= 0 ? px[nowIndex] : NOW_AT * TW} bandBoxes={bandBoxes} offset={width / 2} tone={tone} />
            </ScrollView>
        </Animated.View>
        {/* the playhead: a pentagon pointing down at the axis and a hairline through it to the bottom edge, where the
            tab bar's Timeline arrow points back up (Marcin, 01.12.2026: that arrow is the playhead's lower one) */}
        <View pointerEvents="none" style={[s.head, { left: width / 2 - 1, backgroundColor: tone.brand }]} />
        <Svg pointerEvents="none" width={16} height={20} style={[s.arrow, { left: width / 2 - 8, top: 0 }]}>
          <Polygon points="0,0 16,0 16,12 8,20 0,12" fill={tone.brand} />
        </Svg>
      </View>
    );
  }),
);

const Track = memo(function Track({ stops, px, nowX, bandBoxes, offset, tone }: { stops: Stop[]; px: number[]; nowX: number; bandBoxes: (Timeline['bands'][number] & { left: number; w: number })[]; offset: number; tone: Tone }) {
  return (
    <View style={StyleSheet.absoluteFill}>
      {bandBoxes.map((b) => (
        <View key={b.id} style={{ position: 'absolute', left: offset + b.left, width: Math.max(0, b.w - 2), top: AXIS - BAND / 2, height: BAND, backgroundColor: b.color }} />
      ))}
      {stops.map((st, i) => {
        if (st.id === 'now') return null;
        const fiction = !!st.fiction;
        const x = offset + px[i];
        return (
          <View key={st.id} pointerEvents="none">
            <View style={{ position: 'absolute', left: x - 1, width: 2, borderRadius: 1, height: TICK, top: fiction ? AXIS + BAND / 2 + 2 : AXIS - BAND / 2 - 2 - TICK, backgroundColor: fiction ? kindColor(st.context.inspired?.kind) : tone.ink }} />
          </View>
        );
      })}
      {/* Now keeps its own place on the track */}
      {/* Now on the axis: a spot of the one dot (components/TimeDot.tsx); when the dot has something to say elsewhere it
          goes out here and lights up there */}
      <View pointerEvents="none" style={[s.now, { left: offset + nowX - 9 }]}>
        <DotSpot rank={1} color={tone.brand} size={10} ring={4} lean={false} />
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  wrap: { height: H, borderTopWidth: 1, overflow: 'hidden' },
  head: { position: 'absolute', top: 4, bottom: 0, width: 2 },
  arrow: { position: 'absolute' },
  now: { position: 'absolute', top: AXIS - 9, width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
});
