import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { alpha } from '@/lib/tone';
import { c, f, titleFuture } from '@/theme/app';

// TimeGennie has no mascot (Marcin, 03.12.2026): the voice of every hint is the dot, the red dot of Now. The phone's
// copy of the web's components/TimeDot.tsx (apps/app and apps/web), in React Native.
//
// There is ONE dot: the places it can stand are spots (<DotSpot />): the dot in the logo (rank 0), Now on the
// timeline's axis (1), the start of a line it says (<DotSays />, 2), the tour's card (3). Among the spots on the
// screen in front (a tab in the back does not count), the highest rank wins, then the one that spoke last; a line that
// has said its piece (4 to 9 s, the time it takes to read it) gives the dot back and it goes home (the axis, else the
// logo). When the spot changes, the dot goes out where it stood and lights up at the new one; it never flies across.
//
// It follows the time of the spot it stands in: now the safelight vermilion, the past amber, the future the plain cool
// coral (the accent anchors of the web's lib/timeTone.ts, a proposal for Marcin). Its character is micro-expressions
// only: it breathes, pops up as it speaks, leans 3 px toward its time, sweeps through time while it loads, blinks twice
// when done, squashes "hmm" while it guesses, shakes a little on an error (never red) and nudges toward what it waits
// for. With reduced motion only its color moves.

export type Tense = 'now' | 'past' | 'future';
export type DotMood = 'idle' | 'loading' | 'done' | 'hmm' | 'oops' | 'wait';
export const TENSE: Record<Tense, string> = { now: '#FF5F45', past: '#E8892E', future: '#F2606F' };

// ── the one dot: which spot holds it ──
type Spot = { rank: number; said: number; hold: number; on: boolean };
const spots = new Map<string, Spot>();
const subs = new Set<() => void>();
let here: string | null = null;
let ticker: ReturnType<typeof setInterval> | null = null;

function pick() {
  const now = Date.now();
  let best: string | null = null;
  let b: Spot | null = null;
  for (const [id, s] of spots) {
    if (!s.on || now - s.said > s.hold) continue;
    if (!b || s.rank > b.rank || (s.rank === b.rank && s.said > b.said)) {
      best = id;
      b = s;
    }
  }
  if (best !== here) {
    here = best;
    subs.forEach((fn) => fn());
  }
}
function subscribe(fn: () => void) {
  subs.add(fn);
  // a line's hold runs out on its own: look again a few times a second while anything can hold the dot
  if (!ticker) ticker = setInterval(pick, 250);
  return () => {
    subs.delete(fn);
    if (!subs.size && ticker) {
      clearInterval(ticker);
      ticker = null;
    }
  };
}
/** whether the dot stands in the spot with this id */
export const useDotHere = (id: string) => useSyncExternalStore(subscribe, () => here === id);

/** A place the dot can stand. Only the spot the dot stands in shows it; the others keep its place, empty. */
export function DotSpot({ id: given, rank = 0, tense = 'now', mood = 'idle', toward, color, sayKey, hold = Infinity, size = 10, ring = 4, lean = true, style }: {
  /** the spot's id, when its owner wants to know whether the dot stands in it (useDotHere) */
  id?: string;
  /** who gets the dot: the tour 3, a line 2, the axis 1, the logo 0 */
  rank?: number;
  tense?: Tense;
  mood?: DotMood;
  /** loading: the time it travels to (the sweep runs from the far side of now toward it) */
  toward?: Tense;
  /** a fixed color instead of the tense's (the axis follows the screen's brand, the logo keeps its vermilion) */
  color?: string;
  /** a new value: the spot says something new, takes the dot (among its rank) and the dot pops */
  sayKey?: unknown;
  /** ms the spot keeps the dot after it spoke; Infinity for homes and anything still going on */
  hold?: number;
  size?: number;
  ring?: number;
  /** leans 3 px toward its time (off in a trail, where its middle is the corner's center) */
  lean?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const own = useId();
  const id = given ?? own;
  const focused = useIsFocused();
  const isHere = useDotHere(id);
  useEffect(() => {
    spots.set(id, { rank, said: rank > 0 ? Date.now() : 0, hold, on: focused });
    pick();
    return () => {
      spots.delete(id);
      pick();
    };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const s = spots.get(id);
    if (!s) return;
    Object.assign(s, { rank, hold, on: focused });
    if (focused && rank > 0) s.said = Date.now(); // back on screen: it says its line again
    pick();
  }, [id, rank, hold, focused]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    const s = spots.get(id);
    if (s) s.said = Date.now();
    pick();
  }, [sayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const reduced = useReducedMotion();
  const base = color ?? TENSE[tense];
  const shown = useSharedValue(isHere ? 1 : 0);
  const pulse = useSharedValue(0); // the mood's loop, 0 → 1
  const blink = useSharedValue(1);
  const sweep = useSharedValue(0);
  const fade = useSharedValue(isHere ? 1 : 0);
  // in and out by scaling and fading at once, with a light bounce (Marcin, 03.12.2026; the web's tdot-in and
  // tdot-out): it goes out where it stood (a touch bigger, then away, slowing to the end, 340 ms) and lights up where
  // it lands (from nothing a little past its size, settling softly, 520 ms). Marcin, 03.12.2026: not abrupt
  useEffect(() => {
    if (reduced) return void (shown.value = fade.value = isHere ? 1 : 0);
    shown.value = isHere
      ? withDelay(340, withSequence(withTiming(1.07, { duration: 285, easing: Easing.bezier(0.22, 1, 0.36, 1) }), withTiming(1, { duration: 235, easing: Easing.inOut(Easing.quad) })))
      : withSequence(withTiming(1.06, { duration: 75, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 265, easing: Easing.bezier(0.45, 0, 0.25, 1) }));
    fade.value = isHere
      ? withDelay(340, withTiming(1, { duration: 285, easing: Easing.bezier(0.22, 1, 0.36, 1) }))
      : withDelay(75, withTiming(0, { duration: 265, easing: Easing.bezier(0.45, 0, 0.25, 1) }));
  }, [isHere, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  // a new line from the spot that already holds it: a pop
  useEffect(() => {
    if (!isHere || reduced || first.current) return;
    blink.value = withSequence(withTiming(0.5, { duration: 0 }), withTiming(1.2, { duration: 190 }), withTiming(1, { duration: 130 }));
  }, [sayKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    cancelAnimation(pulse);
    cancelAnimation(sweep);
    pulse.value = 0;
    sweep.value = 0;
    if (mood === 'loading') sweep.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1, false);
    if (reduced) return;
    if (mood === 'idle') pulse.value = withRepeat(withSequence(withTiming(1, { duration: 1600 }), withTiming(0, { duration: 1600 })), -1, false);
    else if (mood === 'loading') pulse.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false);
    else if (mood === 'hmm') pulse.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.quad) }), -1, false);
    else if (mood === 'wait') pulse.value = withRepeat(withSequence(withTiming(0, { duration: 3200 }), withTiming(1, { duration: 320 }), withTiming(0, { duration: 480 })), -1, false);
    else if (mood === 'oops') pulse.value = withSequence(withTiming(1, { duration: 320 }), withTiming(0, { duration: 0 }));
    else if (mood === 'done') blink.value = withSequence(withTiming(1.3, { duration: 120 }), withTiming(1, { duration: 120 }), withTiming(1.3, { duration: 120 }), withTiming(1, { duration: 240 }));
  }, [mood, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const to = toward ?? tense;
  const from = to === 'past' ? TENSE.future : TENSE.past;
  const sweepEnd = to === 'now' ? TENSE.past : TENSE[to];
  const sweepMid = to === 'now' ? TENSE.future : TENSE.now;
  const oops = mood === 'oops';
  const fill = oops ? desaturate(base) : base;
  const dot = useAnimatedStyle(() => {
    let sx = shown.value * blink.value;
    let sy = sx;
    let tx = 0;
    let ty = 0;
    if (mood === 'idle') sx = sy = sx * (1 + 0.08 * pulse.value);
    else if (mood === 'hmm') {
      const p = pulse.value;
      const a = p < 0.25 ? p / 0.25 : p < 0.5 ? 1 - (p - 0.25) / 0.25 : 0;
      const b = p >= 0.25 && p < 0.5 ? (p - 0.25) / 0.25 : p >= 0.5 && p < 0.75 ? 1 - (p - 0.5) / 0.25 : 0;
      sx *= 1 + 0.18 * a - 0.1 * b;
      sy *= 1 - 0.16 * a + 0.1 * b;
    } else if (mood === 'oops') tx = Math.sin(pulse.value * Math.PI * 2) * 2;
    else if (mood === 'wait') ty = 2 * pulse.value;
    const bg = mood === 'loading' ? interpolateColor(sweep.value, [0, 0.5, 1], [from, sweepMid, sweepEnd]) : fill;
    return { backgroundColor: bg, opacity: fade.value, transform: [{ translateX: tx }, { translateY: ty }, { scaleX: sx }, { scaleY: sy }] };
  });
  // the halo: the same 4 px ring as Now on the axis; breathing it grows a little, loading it goes out as a sonar ring
  const halo = useAnimatedStyle(() => {
    const s = shown.value * blink.value;
    if (mood === 'loading') return { opacity: fade.value * s * (1 - pulse.value) * 0.5, transform: [{ scale: s * (1 + (24 / (size + 2 * ring)) * pulse.value) }] };
    const grow = mood === 'idle' ? 1 + 0.12 * pulse.value : 1;
    return { opacity: fade.value * s * 0.25 * (mood === 'idle' ? 1 + 0.28 * pulse.value : 1), transform: [{ scale: s * grow }] };
  });
  const box = size + 2 * ring;
  const shift = lean && !reduced ? (tense === 'past' ? -3 : tense === 'future' ? 3 : 0) : 0;
  return (
    <View pointerEvents="none" style={[{ width: size, height: size, transform: [{ translateX: shift }] }, style]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Animated.View style={[{ position: 'absolute', left: -ring, top: -ring, width: box, height: box, borderRadius: box / 2, backgroundColor: fill }, halo]} />
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2 }, dot]} />
    </View>
  );
}

/** the dot's color a moment pale (oops): never red, red is the brand's */
function desaturate(hex: string) {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r0, g0, b0] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const l = 0.3 * r0 + 0.59 * g0 + 0.11 * b0;
  const m = (v: number) => Math.round(l + (v - l) * 0.45);
  return `rgb(${m(r0)}, ${m(g0)}, ${m(b0)})`;
}

const SIZES = {
  md: { r: 20, r2: 5, dx: 20, gap: 10, pv: 9, pNear: 15, pFar: 16, dot: 10, ring: 4, dotTop: 6, text: 15, lh: 22, past: 18, future: 17 },
  sm: { r: 16, r2: 4, dx: 16, gap: 8, pv: 7, pNear: 12, pFar: 12, dot: 8, ring: 3, dotTop: 5, text: 13, lh: 18, past: 15, future: 14 },
};

/** The face of a line in its time: now the text face, the past the past's serif in italic, the future its condensed face. */
export function lineFace(tense: Tense, size: 'sm' | 'md' = 'md') {
  const z = SIZES[size];
  if (tense === 'past') return { fontFamily: f.titleItalic, fontSize: z.past, lineHeight: z.lh + (size === 'md' ? 2 : 1) };
  if (tense === 'future') return { fontFamily: titleFuture, fontSize: z.future, lineHeight: z.lh, letterSpacing: 0.17 };
  return { fontFamily: f.medium, fontSize: z.text, lineHeight: z.lh };
}

/** A line in the dot's voice: its trail (Marcin, 03.12.2026), the web's DotSays. A dark ground that opens out of the
 *  dot and closes back into it; its round end holds the dot (the dot's middle is the corner's center: md 20 px in and
 *  down with a 20 px corner, sm 16), the far end cut almost square, a hairline in the line's time along its foot. The
 *  text starts at the dot and keeps that edge. The ground is out only while the dot stands here; when the dot goes home
 *  the words stay, quieter (a tap on them brings the dot back), and a `float` line laid over the photo goes whole.
 *  One time per line: a line about two times is two lines. */
export function DotSays({ children, tense = 'now', mood = 'idle', toward, sayKey, size = 'md', side = 'left', stay = false, float = false, role, style }: {
  children: string;
  tense?: Tense;
  mood?: DotMood;
  toward?: Tense;
  /** a new value: it says something new (by default a change of the text) */
  sayKey?: unknown;
  size?: 'sm' | 'md';
  /** keep the dot here while this is on (loading, an error); otherwise it stays for the time it takes to read it */
  stay?: boolean;
  /** the dot on the left (the text flush left) or on the right (the text flush right, a line at the screen's right) */
  side?: 'left' | 'right';
  float?: boolean;
  role?: 'status' | 'alert';
  style?: StyleProp<ViewStyle>;
}) {
  const id = useId();
  const isHere = useDotHere(id);
  const [key, setKey] = useState(0);
  const last = useRef<unknown>(sayKey ?? children);
  useEffect(() => {
    const now = sayKey ?? children;
    if (last.current === now) return;
    last.current = now;
    setKey((k) => k + 1);
  }, [children, sayKey]);
  const hold = stay ? Infinity : Math.min(9000, Math.max(4000, 2500 + children.length * 55));
  const z = SIZES[size];
  const flip = side === 'right';
  const color = TENSE[tense];
  const reduced = useReducedMotion();
  // the ground opens out of the dot (scaled from the dot's middle) and closes back into it
  const open = useSharedValue(isHere ? 1 : 0);
  useEffect(() => {
    open.value = reduced ? (isHere ? 1 : 0) : isHere ? withDelay(120, withTiming(1, { duration: 500, easing: Easing.bezier(0.2, 0.8, 0.2, 1) })) : withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) });
  }, [isHere, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  const ground = useAnimatedStyle(() => ({ opacity: Math.min(1, open.value * 1.6), transform: [{ scale: 0.15 + 0.85 * open.value }] }));
  // the dot makes its own room (Marcin, 03.12.2026: "the text stands where the dot would start, and the dot pushes it
  // aside"): while it is elsewhere its place and the gap close up and the words start where it would stand; coming
  // back it opens them and the words move over. It goes out in place first (340 ms), then the room closes.
  const room = useSharedValue(isHere ? 1 : 0);
  useEffect(() => {
    room.value = reduced ? (isHere ? 1 : 0) : isHere ? withTiming(1, { duration: 280 }) : withDelay(340, withTiming(0, { duration: 280 }));
  }, [isHere, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  const roomStyle = useAnimatedStyle(() => ({ width: (z.dot + z.gap) * room.value }));
  const whole = useAnimatedStyle(() => ({ opacity: float ? open.value : 1 }));
  const words = useAnimatedStyle(() => ({ color: interpolateColor(open.value, [0, 1], [c.text.secondary, '#F1EDE6']) }));
  const body = (
    <Animated.View
      style={[s.trail, { flexDirection: flip ? 'row-reverse' : 'row', paddingVertical: z.pv, paddingLeft: flip ? z.pFar : z.pNear, paddingRight: flip ? z.pNear : z.pFar },
        // in the page's flow the dot's edge is the container's edge and the ground reaches past it (Marcin, 03.12.2026)
        !float && (flip ? { marginRight: -z.pNear } : { marginLeft: -z.pNear }),
        whole]}
      accessibilityRole={role === 'alert' ? 'alert' : 'text'}
      accessibilityLiveRegion={role ? (role === 'alert' ? 'assertive' : 'polite') : undefined}
      accessibilityLabel={children}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          s.ground,
          flip
            ? { borderTopLeftRadius: z.r2, borderBottomLeftRadius: z.r2, borderTopRightRadius: z.r, borderBottomRightRadius: z.r }
            : { borderTopLeftRadius: z.r, borderBottomLeftRadius: z.r, borderTopRightRadius: z.r2, borderBottomRightRadius: z.r2 },
          { transformOrigin: flip ? `100% ${z.dx}px` : `${z.dx}px ${z.dx}px` },
          ground,
        ]}
      >
        <LinearGradient
          colors={[alpha(color, 0.8), alpha(color, 0)]}
          start={{ x: flip ? 1 : 0, y: 0 }}
          end={{ x: flip ? 0 : 1, y: 0 }}
          style={[s.hair, flip ? { right: z.dx, left: 10 } : { left: z.dx, right: 10 }]}
        />
      </Animated.View>
      <Animated.View style={[{ alignItems: flip ? 'flex-end' : 'flex-start' }, roomStyle]}>
        <DotSpot id={id} rank={2} tense={tense} mood={mood} toward={toward} sayKey={key} hold={hold} size={z.dot} ring={z.ring} lean={false} style={{ marginTop: z.dotTop }} />
      </Animated.View>
      <Animated.Text style={[lineFace(tense, size), { flexShrink: 1, textAlign: flip ? 'right' : 'left' }, words]}>{children}</Animated.Text>
    </Animated.View>
  );
  if (stay || float) return <View style={[{ alignSelf: flip ? 'flex-end' : 'flex-start', maxWidth: '100%' }, style]} pointerEvents={float ? 'none' : 'box-none'}>{body}</View>;
  // pointing at the line (a tap) brings the dot back to say it again
  return (
    <Pressable onPress={() => !isHere && setKey((k) => k + 1)} style={[{ alignSelf: flip ? 'flex-end' : 'flex-start', maxWidth: '100%' }, style]} accessibilityRole="text">
      {body}
    </Pressable>
  );
}

const s = StyleSheet.create({
  trail: { alignItems: 'flex-start', maxWidth: '100%' },
  ground: { backgroundColor: 'rgba(10, 10, 10, 0.8)', elevation: 6, shadowColor: '#000', shadowOpacity: 0.8, shadowRadius: 14, shadowOffset: { width: 0, height: 10 } },
  hair: { position: 'absolute', bottom: 0, height: 1 },
});
