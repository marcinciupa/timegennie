import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { ImagesSquare, Info, MagicWand, Sparkle } from 'phosphor-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '@/components/Screen';
import { AgeDial } from '@/components/timeline/AgeDial';
import { EraSheet } from '@/components/timeline/EraSheet';
import { ExamplesSheet } from '@/components/timeline/ExamplesSheet';
import { PhotoSlot } from '@/components/timeline/PhotoSlot';
import { Ruler, type RulerHandle } from '@/components/timeline/Ruler';
import { SourceChip } from '@/components/timeline/SourceChip';
import { TOUR, TimelineTour, setTourOff, setTourOn, tourIsNew, type TourTarget } from '@/components/timeline/TimelineTour';
import { CAMPAIGN_ICON, NOW, NOW_AGES, formatLabel, type Stop } from '@/components/timeline/stops';
import { DotSays, type Tense } from '@/components/TimeDot';
import { keep } from '@/lib/album';
import { usePrice } from '@/lib/pricing';
import { useFormat } from '@/lib/formats';
import { develop, loadTimeline, media, type Subject, type Timeline } from '@/lib/api';
import { alpha, ctaGradient, r, setTimelineTone, toneAt } from '@/lib/tone';
import { NOW_AT, c, f, radius, titleFuture } from '@/theme/app';

// The Timeline, TimeGennie's way in (the web's /timeline on a phone, TimeMachine.tsx): the header with the campaign's
// bell; the readout (the year and the stop) between About and the era's Examples; the photo in its paper mount with
// the age dials beside it; the presets (every one folded to its square, Marcin 01.12.2026) and Develop; the full-width
// timeline at the bottom; the campaign is an effect tile first in the presets' row. All on one screen with no page scroll (family rule). It opens on
// Now (the photo as it is, free); the screen's tones follow the playhead.
const EX_TIP = 'tg-ex-tip';
const GAP = 0.0011; // stops closer than this on the track form a cluster (the web's rule)
const DEV_W = 136;
const TILE = 48;

/** The web's cluster rule: stops closer than GAP are laid out GAP apart around the cluster's middle (pushing each one
 *  right drifted a dense run by a decade), and kept on their own side of Now. */
function spread(list: Stop[]): Stop[] {
  const all = [...list].sort((a, b) => a.x - b.x);
  for (let i = 0; i < all.length; ) {
    let j = i;
    while (j + 1 < all.length && all[j + 1].x - all[j].x < GAP) j++;
    if (j > i) {
      const mid = (all[i].x + all[j].x) / 2;
      let start = mid - ((j - i) * GAP) / 2;
      if (all[i].x < NOW_AT) start = Math.min(start, NOW_AT - GAP / 2 - (j - i) * GAP);
      else start = Math.max(start, NOW_AT + GAP / 2);
      for (let k = i; k <= j; k++) all[k] = { ...all[k], x: start + (k - i) * GAP };
    }
    i = j + 1;
  }
  return all;
}

export default function TimelineScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ stop?: string; preset?: string; fx?: string; age?: string; at?: string }>();
  const [data, setData] = useState<Timeline | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const load = useCallback(() => {
    setLoadError(null);
    loadTimeline().then(setData, (e: Error) => setLoadError(e.message));
  }, []);
  useEffect(load, [load]);

  const stops = useMemo<Stop[]>(() => {
    if (!data) return [NOW];
    const eras = spread(data.eras);
    // Now's examples stand for its age presets (the web's panelEra): an example at 20, 40, 60 or 80 is that tile's
    const nowEx = data.nowExamples.map((x) => (NOW_AGES.includes(x.age) ? { ...x, preset: `age-${x.age}` } : x));
    return [...eras, { ...NOW, context: { ...NOW.context, examples: nowEx } }].sort((a, b) => a.x - b.x);
  }, [data]);
  // the picked stop by its id (the stops arrive after the first render; the timeline opens on Now)
  const [picked, setPicked] = useState('now');
  const index = Math.max(0, stops.findIndex((s) => s.id === picked));
  const setIndex = useCallback((i: number) => setPicked(stops[i]?.id ?? 'now'), [stops]);
  const stop = stops[index] ?? NOW;
  const isNow = stop.id === 'now';
  const tone = toneAt(stop.x);
  useEffect(() => setTimelineTone(tone), [tone]);
  const future = stop.x > NOW_AT + 0.001;

  const [preset, setPreset] = useState(0);
  const pendingPreset = useRef<string | null>(null);
  useEffect(() => {
    const want = pendingPreset.current;
    pendingPreset.current = null;
    const i = want ? stop.presets.findIndex((p) => p.id === want) : -1;
    setPreset(i >= 0 ? i : 0);
  }, [stop.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // a jump to a stop (the Exhibition, the bell, a stop page): ?stop=<era>&preset=<preset>&fx=<effect>&age=<n>
  const jump = useCallback(
    (id?: string, presetId?: string) => {
      const i = stops.findIndex((s) => s.id === id);
      if (i < 0) return;
      if (i === index) {
        const p = stops[i].presets.findIndex((q) => q.id === presetId);
        if (p >= 0) setPreset(p);
        return;
      }
      pendingPreset.current = presetId ?? null;
      setIndex(i);
    },
    [stops, index, setIndex],
  );
  useEffect(() => {
    if (!data) return;
    if (params.stop) jump(params.stop, params.preset);
    if (params.fx) setFx(params.fx);
    const a = Number(params.age);
    if (a >= 5 && a <= 95) setAge(Math.round(a / 5) * 5);
  }, [data, params.stop, params.preset, params.fx, params.age, params.at]); // eslint-disable-line react-hooks/exhaustive-deps
  const goHref = (href: string) => {
    const q = new URLSearchParams(href.split('?')[1] ?? '');
    jump(q.get('stop') ?? undefined, q.get('preset') ?? undefined);
    const f = q.get('fx');
    if (f) setFx(f);
  };
  const promo = data?.promo ?? null;
  const stage = data?.stage ?? null;
  // the campaign effect switched on (Marcin, 01.12.2026: a campaign is an effect on top of any preset): it stays on
  // while the timeline moves and works on every stop that offers it today (never at Now, never on the stops kept free)
  const [fx, setFx] = useState<string | null>(null);
  const fxOn = fx && stop.effects?.some((e) => e.id === fx) ? fx : null;
  const fxName = stop.effects?.find((e) => e.id === fxOn)?.name;

  // ── the photo (it stays on the phone until Develop sends it) ──
  const [photo, setPhoto] = useState<{ uri: string; sample?: Subject } | null>(null);
  const [photoAge, setPhotoAge] = useState<number | null>(null);
  const [age, setAge] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [format, setFormat] = useFormat();
  const fresh = (next: { uri: string; sample?: Subject } | null) => {
    setPhoto(next);
    setPhotoAge(null);
    setAge(null);
    setError(null);
  };
  const pick = async (camera: boolean) => {
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [4, 5], quality: 0.85 };
    if (camera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return setError('The camera is off for TimeGennie. Turn it on in Settings, or pick a photo from the gallery.');
    }
    const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (res.canceled || !res.assets[0]) return;
    fresh({ uri: res.assets[0].uri });
  };
  const sample = (p: Subject) => fresh({ uri: media(`/examples/subjects/${p.id}.jpg`), sample: p });

  // ── Develop: a dev server only for now, as on the web (api/dev/develop): a real edit, real money ──
  const fromAge = photoAge ?? photo?.sample?.age ?? 30;
  const ageOnly = isNow && age !== null && Math.abs(age - fromAge) >= 5;
  const waits = isNow && !ageOnly;
  const presetId = isNow ? 'as-shot' : (stop.presets[preset]?.id ?? '');
  const key = photo ? `${photo.uri}|${stop.id}|${presetId}|${fromAge}|${age}|${format}|${fxOn ?? ''}` : '';
  const [results, setResults] = useState<Record<string, string>>({});
  const [developing, setDeveloping] = useState<string | null>(null);
  const [before, setBefore] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const ruler = useRef<RulerHandle>(null);
  const result = results[key] ?? null;
  // a picture back: the dot says "There you are" for about three seconds (two blinks), then it goes home
  const [doneKey, setDoneKey] = useState<string | null>(null);
  useEffect(() => {
    if (!doneKey) return;
    const t = setTimeout(() => setDoneKey(null), 3200);
    return () => clearTimeout(t);
  }, [doneKey]);
  /** the time the stop is in: the dot's color and the face of what it says about it */
  const tense: Tense = isNow ? 'now' : future ? 'future' : 'past';
  const busyLine = tense === 'past' ? `Going back to ${formatLabel(stop.label)}…` : tense === 'future' ? `Going forward to ${formatLabel(stop.label)}…` : `Making you ${age ?? fromAge}…`;
  const doneLine = doneKey && doneKey === key && result ? (isNow ? `There you are, at ${age ?? fromAge}.` : `There you are, in ${formatLabel(stop.label)}.`) : null;
  const busy = !!key && developing === key;
  const localUri = async (uri: string) => {
    if (!/^https?:/.test(uri)) return uri;
    const dir = new Directory(Paths.cache, 'samples');
    if (!dir.exists) dir.create({ intermediates: true });
    const file = new File(dir, uri.split('/').pop()!);
    if (!file.exists) await File.downloadFileAsync(uri, file);
    return file.uri;
  };
  const cancel = () => {
    abort.current?.abort();
    abort.current = null;
    setDeveloping(null);
  };
  const run = async () => {
    if (developing) return cancel();
    if (!photo) return pick(true);
    // Develop waits for a time: the timeline sways once, so the eye goes to it (the web's ruler hint)
    if (waits) return ruler.current?.nudge();
    const k = key;
    const ctrl = new AbortController();
    abort.current = ctrl;
    setDeveloping(k);
    setError(null);
    setDoneKey(null);
    try {
      const blob = await develop({ uri: await localUri(photo.uri), era: stop.id, preset: isNow ? '' : presetId, from: fromAge, to: age ?? fromAge, format, fx: fxOn, signal: ctrl.signal });
      const item = await keep(blob, { era: stop.id, eraName: stop.name, label: formatLabel(stop.label), preset: [stop.presets[preset]?.name, fxName].filter(Boolean).join(' + ') });
      setResults((r0) => ({ ...r0, [k]: item.uri }));
      setDoneKey(k);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message);
    } finally {
      if (abort.current === ctrl) abort.current = null;
      setDeveloping((d) => (d === k ? null : d));
    }
  };
  // at Now the tiles are the ages (As shot, then 20, 40, 60, 80): the chosen one follows the age dial
  useEffect(() => {
    if (isNow) setPreset(age === null ? 0 : NOW_AGES.indexOf(age) + 1);
  }, [age, isNow]);
  const ready = !!photo && !waits;
  // what Develop says, as the web's: what it waits for, then the price (the server's, /api/public/pricing)
  const price = usePrice();
  const devLine = !photo ? 'add a photo' : waits ? 'pick a time or age' : busy ? 'half a minute' : `${price} Moments`;

  // ── the slot's size: it fills the room between the readout and the presets (Marcin, 01.12.2026): as wide as the
  // screen less the two dials, as tall as the room, from 4:5 up to 9:16. The photo is never cropped: it shows whole
  // inside it (PhotoSlot) ──
  const [room, setRoom] = useState({ w: 0, h: 0 });
  const onRoom = (e: LayoutChangeEvent) => setRoom({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const slotW = Math.max(0, Math.min(room.w - 2 * 22 - 2 * 44 - 16, (room.h - 8) * 0.8));
  const slotH = Math.max(slotW * 1.25, Math.min(room.h - 8, (slotW * 16) / 9));
  const [sheet, setSheet] = useState(false);
  const [examples, setExamples] = useState(false);
  const [peek, setPeek] = useState<string | null>(null);
  const closeSheet = useCallback(() => setSheet(false), []);
  const closeExamples = useCallback(() => setExamples(false), []);
  // a swipe over the photo opens a drawer, as on the web's phone: toward the right About, toward the left Examples; a
  // swipe with a drawer open closes it. The dials keep their own (vertical) drags, and the outer 24 px belong to the
  // system's back gesture.
  const { width: screenW } = useWindowDimensions();
  const drawers = useRef({ sheet, examples });
  drawers.current = { sheet, examples };
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (e, g) => {
        const x0 = e.nativeEvent.pageX - g.dx;
        if (x0 < 24 || x0 > screenW - 24) return false;
        return Math.abs(g.dx) > 30 && Math.abs(g.dy) < Math.abs(g.dx) * 0.6 && !drawers.current.sheet && !drawers.current.examples;
      },
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) < 60 || Math.abs(g.dy) > Math.abs(g.dx) * 0.6) return;
        if (g.dx > 0) setSheet(true);
        else setExamples(true);
      },
    }),
  ).current;
  const count = stop.context.examples.length;
  // a new stop shows its presets from the start (the row kept the last stop's scroll and hid the chosen tile)
  const row = useRef<ScrollView>(null);
  useEffect(() => row.current?.scrollTo({ x: 0, animated: false }), [stop.id]);
  // the chosen tile stays in view (an age set on the dial picks a tile that may stand past the row's edge)
  const tileX = useRef<Record<string, number>>({});
  const rowW = useRef(0);
  const rowX = useRef(0);
  useEffect(() => {
    const id = stop.presets[preset]?.id;
    const x = id ? tileX.current[id] : undefined;
    if (x === undefined || !rowW.current) return;
    if (x < rowX.current || x + 136 > rowX.current + rowW.current) row.current?.scrollTo({ x: Math.max(0, x - 16), animated: true });
  }, [preset, stop.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // a preset picked by hand lights the Examples button in the accent, which then fades (Marcin, 03.12.2026: on a phone
  // the examples hide behind that button, so switching looks points at it); the next pick lights it again
  const hint = useSharedValue(0);
  const reduced = useReducedMotion();
  // the first preset picked on this phone: the dot says where the examples are, under their button (Marcin,
  // 03.12.2026); once said, never again
  const [exTip, setExTip] = useState(false);
  const exTipSeen = useRef<boolean | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(EX_TIP).then((v) => (exTipSeen.current = !!v), () => (exTipSeen.current = true));
  }, []);
  useEffect(() => {
    if (!exTip) return;
    const t = setTimeout(() => setExTip(false), 7000);
    return () => clearTimeout(t);
  }, [exTip]);
  const pointAtExamples = () => {
    if (count && exTipSeen.current === false) {
      exTipSeen.current = true;
      AsyncStorage.setItem(EX_TIP, '1').catch(() => {});
      setExTip(true);
    }
    if (!count || reduced) return;
    hint.value = withSequence(withTiming(1, { duration: 120 }), withDelay(500, withTiming(0, { duration: 1200, easing: Easing.out(Easing.quad) })));
  };
  const hintRing = useAnimatedStyle(() => ({ borderColor: interpolateColor(hint.value, [0, 1], [tone.lineStrong, tone.cta]) }));
  const hintBadge = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(hint.value, [0, 1], [tone.ink, tone.cta]), transform: [{ scale: 1 + 0.15 * hint.value }] }));
  const hintText = useAnimatedStyle(() => ({ color: interpolateColor(hint.value, [0, 1], [tone.bg, c.text.onAccent]) }));
  // as the web's dial: our estimate (a sample person's known age; the phone does not estimate yet), else what you set
  const leftNote = photoAge !== null ? (fromAge !== photoAge ? `using ${fromAge}` : 'set by you') : photo?.sample ? `est. ${photo.sample.age}` : 'tap to set';
  const tileR = r(radius.lg, tone);

  // ── the first trip (TimelineTour): a step at a time, moved on by doing it; off for good after Skip or the last step ──
  const targets = {
    photo: useRef<View>(null),
    ruler: useRef<View>(null),
    presets: useRef<View>(null),
    age: useRef<View>(null),
    develop: useRef<View>(null),
  } satisfies Record<TourTarget, React.RefObject<View | null>>;
  const [tour, setTour] = useState<number | null>(null);
  const tourFrom = useRef({ preset: 0 });
  const stepFor = () => (!photo ? 0 : waits ? 1 : 2);
  useEffect(() => {
    if (!data) return;
    let on = true;
    const t = setTimeout(async () => on && (await tourIsNew()) && setTour((v) => v ?? stepFor()), 1200);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [!!data]); // eslint-disable-line react-hooks/exhaustive-deps
  const tourNext = () => {
    if (tour === null) return;
    if (tour >= TOUR.length - 1) {
      setTourOff();
      return setTour(null);
    }
    tourFrom.current = { preset };
    setTour(tour + 1);
  };
  useEffect(() => {
    if (tour === 0 && photo) setTour(1);
    else if (tour === 1 && !waits) {
      tourFrom.current = { preset };
      setTour(2);
    } else if (tour === 2 && (preset !== tourFrom.current.preset || stop.presets.length < 2)) setTour(3);
    else if (tour === 3 && age !== null) setTour(4);
    else if (tour === 4 && developing) {
      setTourOff();
      setTour(null);
    }
  }, [tour, photo, waits, preset, age, developing, stop.presets.length]);
  const startTour = () => {
    setTourOn();
    setSheet(false);
    tourFrom.current = { preset };
    setTour(stepFor());
  };

  return (
    <View style={[s.screen, { backgroundColor: tone.bg, paddingTop: insets.top }]}>
      <Header tone={tone} onGo={goHref} />

      {/* the stage above the presets: the readout and the photo; About slides in over it from the left, Examples from
          the right, and a swipe over the photo opens them (the web's phone drawers). The presets, Develop and the
          timeline below stay in view and in reach. */}
      <View style={{ flex: 1 }} {...swipe.panHandlers}>
      {/* the readout: the year and the stop, between the era's About and its Examples (the web's phone header) */}
      <View style={s.readout}>
        <Pressable onPress={() => setSheet(true)} style={[s.round, { borderColor: tone.lineStrong }]} accessibilityRole="button" accessibilityLabel={`About ${stop.name}`}>
          <Info size={18} color={tone.ink} weight="light" />
        </Pressable>
        {/* the year above the name (Marcin, 03.12.2026: on a phone one line has no room for both) */}
        <View style={s.title}>
          <Text style={[s.year, { color: tone.ink }]} numberOfLines={1}>
            {formatLabel(stop.label)}
          </Text>
          <View style={s.nameRow}>
            <Text style={[s.stopName, { color: tone.ink, fontFamily: isNow ? f.mono : future ? titleFuture : f.titleItalic }]} numberOfLines={1}>
              {stop.name}
            </Text>
            <SourceChip stop={stop} compact />
          </View>
        </View>
        <Pressable onPress={() => setExamples(true)} accessibilityRole="button" accessibilityLabel={`Examples of ${stop.name}, ${count}`}>
          <Animated.View style={[s.round, hintRing]}>
            <ImagesSquare size={18} color={tone.ink} weight="light" />
            {count > 0 && (
              <Animated.View style={[s.badge, hintBadge]}>
                <Animated.Text style={[s.badgeText, hintText]}>{count}</Animated.Text>
              </Animated.View>
            )}
          </Animated.View>
        </Pressable>
      </View>

      {/* the photo with the age dials beside it */}
      <View style={s.middle} onLayout={onRoom}>
        {room.h > 0 && (
          <View style={[s.dials, { height: slotH }]}>
            <AgeDial label="Your age" value={photoAge} mark={photo?.sample?.age} onChange={setPhotoAge} onClear={() => setPhotoAge(null)} note={leftNote} tone={tone} side="left" height={slotH} />
            <View ref={targets.photo} collapsable={false}>
            <PhotoSlot
              w={slotW}
              h={slotH}
              photo={photo?.uri ?? null}
              sampleName={photo?.sample?.name}
              result={result}
              before={before}
              onBefore={setBefore}
              stop={stop}
              subjects={data?.subjects ?? []}
              onGallery={() => pick(false)}
              onCamera={() => pick(true)}
              onSample={sample}
              onClear={() => fresh(null)}
              busy={busy}
              busyLine={busyLine}
              done={doneLine}
              tense={tense}
              onCancel={cancel}
              error={error}
              onDismissError={() => setError(null)}
              format={format}
              onFormat={setFormat}
              tone={tone}
            />
            </View>
            <View ref={targets.age} collapsable={false}>
            <AgeDial label="Age to show" value={age} onChange={setAge} onClear={() => setAge(null)} note={age === null || Math.abs(age - fromAge) < 5 ? 'same age' : `${age > fromAge ? '+' : '−'}${Math.abs(age - fromAge)} years`} tone={tone} side="right" accent height={slotH} />
            </View>
          </View>
        )}
        {!data && (
          <View style={s.loading}>
            {loadError ? (
              <Pressable onPress={load} accessibilityRole="button">
                <Text style={[s.loadText, { color: tone.muted }]}>The timeline did not load ({loadError}). Tap to try again.</Text>
              </Pressable>
            ) : (
              <ActivityIndicator color={tone.brand} />
            )}
          </View>
        )}
      </View>

      {exTip && tour === null && !examples && (
        <View pointerEvents="none" style={s.exTip}>
          <DotSays float side="right" size="sm" role="status">Check examples</DotSays>
        </View>
      )}
      <EraSheet stop={stop} open={sheet} onClose={closeSheet} onTour={startTour} tone={tone} />
      {/* the chosen tile's own id (at Now an age, age-40), not Develop's (as-shot at Now): its example is marked and
          scrolled to as the presets change */}
      <ExamplesSheet stop={stop} presetId={stop.presets[preset]?.id ?? ''} open={examples} onClose={closeExamples} tone={tone} />
      </View>

      {/* the presets as an accordion, every one folded to its square (Marcin, 01.12.2026): the preset's own example,
          else the era's palette; the chosen one wears the accent edge and an inner ring, and its name stands on
          Develop. A long press shows a tile's name. The row scrolls when the squares do not fit. First in the row the
          campaign effects (Marcin, 01.12.2026): a square that switches the effect on or off on top of the chosen preset,
          in the campaign's colors with its icon (an off-stage one: a sparkle and a small "New"); on, it is ringed and its
          name joins the preset's on Develop. */}
      <View style={s.presetRow}>
        <View ref={targets.presets} collapsable={false} style={{ flex: 1 }}>
        <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.presets} onLayout={(e) => (rowW.current = e.nativeEvent.layout.width)} onScroll={(e) => (rowX.current = e.nativeEvent.contentOffset.x)} scrollEventThrottle={64}>
          {!isNow &&
            (stop.effects ?? []).map((e) => {
              const on = fxOn === e.id;
              const camp = e.season && e.season === stage ? promo : null;
              const Icon = (camp && CAMPAIGN_ICON[e.season!]) || Sparkle;
              const ink = camp ? camp.light : tone.ink;
              return (
                <Pressable
                  key={`fx-${e.id}`}
                  onPress={() => setFx(on ? null : e.id)}
                  onLongPress={() => setPeek(`${e.name}: ${e.line}`)}
                  onPressOut={() => setPeek(null)}
                  style={[s.tile, on && s.open, { borderRadius: tileR, backgroundColor: camp ? camp.dark : tone.panel, borderColor: on ? ink : camp ? alpha(camp.light, 0.45) : tone.line }]}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${e.name}, on top of the look. ${e.line}`}
                >
                  <View style={[s.swatch, s.fxWell, { borderRadius: Math.max(2, tileR - 5.5), backgroundColor: camp ? alpha('#000000', 0.15) : alpha(tone.ink, 0.06) }]}>
                    <Icon size={22} color={ink} weight="fill" />
                  </View>
                  {on && (
                    <Text style={[s.tileName, { color: ink }]} numberOfLines={1}>
                      + {e.name}
                    </Text>
                  )}
                  {on && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: tileR - 1.5, borderWidth: 1, borderColor: ink }]} />}
                  {on && (
                    <View style={[s.mark, { backgroundColor: ink }]}>
                      <Text style={[s.markText, { color: camp ? camp.dark : tone.bg }]}>✓</Text>
                    </View>
                  )}
                  {!!e.season && !camp && (
                    <View style={[s.newPill, { borderColor: tone.lineStrong, backgroundColor: tone.panel, borderRadius: r(radius.xs, tone) }]}>
                      <Text style={[s.newText, { color: tone.ink }]}>New</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          {stop.presets.map((p, i) => {
            const on = i === preset;
            const ex = stop.context.examples.find((x) => x.preset === p.id);
            return (
              <Pressable
                key={p.id}
                onLayout={(e) => (tileX.current[p.id] = e.nativeEvent.layout.x)}
                onPress={() => {
                  if (i !== preset) pointAtExamples();
                  setPreset(i);
                  // at Now a tile is an age: As shot clears it, the others set it
                  if (isNow) setAge(i === 0 ? null : NOW_AGES[i - 1]);
                }}
                onLongPress={() => setPeek(p.name)}
                onPressOut={() => setPeek(null)}
                style={[s.tile, (on || stop.presets.length < 2) && s.open, { borderRadius: tileR, backgroundColor: tone.panel, borderColor: on ? tone.cta : tone.line }]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${p.name}. ${p.line}`}
              >
                {isNow ? (
                  i === 0 ? (
                    photo ? (
                      <Image source={{ uri: photo.uri }} style={[s.swatch, { borderRadius: Math.max(2, tileR - 5.5) }]} contentFit="cover" contentPosition="top" />
                    ) : (
                      <View style={[s.swatch, s.center, { borderRadius: Math.max(2, tileR - 5.5), backgroundColor: tone.raised }]}>
                        <Image source={{ uri: media('/guides/face.png') }} style={{ width: '80%', height: '80%' }} contentFit="contain" tintColor={tone.muted} />
                      </View>
                    )
                  ) : ex ? (
                    // an age at Now: its example on a sample person at that age, else the age as the year's mono
                    <Image source={{ uri: media(ex.thumb ?? ex.src) }} style={[s.swatch, { borderRadius: Math.max(2, tileR - 5.5) }]} contentFit="cover" contentPosition="top" />
                  ) : (
                    <View style={[s.swatch, s.center, { borderRadius: Math.max(2, tileR - 5.5), backgroundColor: tone.raised }]}>
                      <Text style={[s.ageText, { color: tone.ink }]}>{NOW_AGES[i - 1]}</Text>
                    </View>
                  )
                ) : ex ? (
                  <Image source={{ uri: media(ex.thumb ?? ex.src) }} style={[s.swatch, { borderRadius: Math.max(2, tileR - 5.5) }]} contentFit="cover" contentPosition="top" />
                ) : (
                  <View style={[s.swatch, s.palette, { borderRadius: Math.max(2, tileR - 5.5) }]}>
                    {(stop.palette.length ? stop.palette : ['#C9C2B4', '#9A8F80']).slice(0, 4).map((col) => (
                      <View key={col} style={{ flex: 1, backgroundColor: col }} />
                    ))}
                  </View>
                )}
                {(on || stop.presets.length < 2) && (
                  <Text style={[s.tileName, { color: tone.ink }]} numberOfLines={1}>
                    {isNow && i === 0 && ageOnly ? (age! > fromAge ? 'Older' : 'Younger') : p.name}
                  </Text>
                )}
                {on && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: tileR - 1.5, borderWidth: 1, borderColor: tone.cta }]} />}
              </Pressable>
            );
          })}
        </ScrollView>
        </View>
        {peek && (
          <View pointerEvents="none" style={[s.peek, { backgroundColor: tone.raised, borderRadius: r(radius.md, tone) }]}>
            <Text style={[s.peekText, { color: tone.ink }]}>{peek}</Text>
          </View>
        )}
        {/* Develop, the web's tile: the accent's gradient with no outline, the wand in a well, the name and a line */}
        <View ref={targets.develop} collapsable={false}>
        <Pressable onPress={run} style={({ pressed }) => [{ opacity: ready || busy ? 1 : 0.7, transform: [{ translateY: pressed ? 1 : 0 }] }]} accessibilityRole="button" accessibilityLabel={`Develop, ${devLine}`}>
          {ready || busy ? (
            <LinearGradient colors={ctaGradient(tone)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.develop, { borderRadius: tileR }]}>
              <DevelopBody busy={busy} line={devLine} ink={c.text.onAccent} well="rgba(0,0,0,0.15)" radius={Math.max(2, tileR - 5.5)} />
            </LinearGradient>
          ) : (
            <View style={[s.develop, { borderRadius: tileR, backgroundColor: tone.panel }]}>
              <DevelopBody busy={false} line={devLine} ink={tone.muted} well={alpha(tone.ink, 0.06)} radius={Math.max(2, tileR - 5.5)} />
            </View>
          )}
        </Pressable>
        </View>
      </View>

      {/* mounted once the stops are in, so it opens on Now */}
      <View ref={targets.ruler} collapsable={false}>
        {data ? <Ruler ref={ruler} stops={stops} bands={data.bands} index={index} onIndex={setIndex} tone={tone} /> : <View style={{ height: 96 }} />}
      </View>

      {tour !== null && !sheet && !examples && (
        <TimelineTour
          step={tour}
          targets={targets}
          onNext={tourNext}
          onSkip={() => {
            setTourOff();
            setTour(null);
          }}
          tone={tone}
        />
      )}
    </View>
  );
}

function DevelopBody({ busy, line, ink, well, radius: wr }: { busy: boolean; line: string; ink: string; well: string; radius: number }) {
  return (
    <>
      <View style={[s.well, { backgroundColor: well, borderRadius: wr }]}>{busy ? <ActivityIndicator color={ink} /> : <MagicWand size={24} color={ink} weight="light" />}</View>
      <View style={{ flexShrink: 1 }}>
        <Text style={[s.devTitle, { color: ink }]}>{busy ? 'Developing' : 'Develop'}</Text>
        <Text style={[s.devLine, { color: ink }]} numberOfLines={1}>
          {line}
        </Text>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1 },
  readout: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 8 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: -4, top: -4, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: f.mono, fontSize: 10 },
  title: { flex: 1, alignItems: 'center' },
  year: { fontFamily: f.monoBold, fontSize: 24, lineHeight: 30, flexShrink: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%' },
  stopName: { fontSize: 20, lineHeight: 24, flexShrink: 1 },
  // room at the sides for the dials' numbers and markers, which hang outward from the rail as on the web
  middle: { flex: 1, paddingHorizontal: 22, justifyContent: 'center' },
  dials: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  loading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadText: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  presetRow: { height: 68, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  // 6 px above for the badges and the tick that hang over a tile, and 6 below, so the tiles stand level with Develop
  presets: { gap: 8, paddingRight: 4, alignItems: 'center', paddingVertical: 6 },
  // the presets as an accordion, as the web's (Marcin, 30.11.2026): the chosen one open with its name, the rest folded
  // to their square
  tile: { width: TILE, height: TILE, padding: 4, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 8 },
  open: { width: 136 },
  swatch: { width: TILE - 11, height: TILE - 11, overflow: 'hidden' },
  tileName: { flexShrink: 1, fontFamily: f.semibold, fontSize: 12, lineHeight: 15, paddingRight: 4 },
  palette: { flexDirection: 'row' },
  mark: { position: 'absolute', right: -4, top: -4, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: f.bold, fontSize: 11, lineHeight: 14 },
  fxWell: { alignItems: 'center', justifyContent: 'center' },
  // right under the Examples button, its dot under the button's middle (12 px in, 44 wide; the sm trail's dot 16 px
  // in); it may lie over whatever is there (Marcin, 03.12.2026)
  exTip: { position: 'absolute', top: 58, right: 18, alignItems: 'flex-end', zIndex: 5 },
  center: { alignItems: 'center', justifyContent: 'center' },
  ageText: { fontFamily: f.monoBold, fontSize: 15 },
  newPill: { position: 'absolute', right: -6, top: -6, borderWidth: 1, paddingHorizontal: 3 },
  newText: { fontFamily: f.bold, fontSize: 9, lineHeight: 12, letterSpacing: 0.4, textTransform: 'uppercase' },
  peek: { position: 'absolute', left: 16, bottom: 64, paddingHorizontal: 10, paddingVertical: 6 },
  peekText: { fontFamily: f.semibold, fontSize: 13 },
  // no outline (Marcin, 03.12.2026): the 1.5 px the edge took is padding now, so the well keeps its place and its
  // concentric corner (tile - 5.5)
  develop: { width: DEV_W, height: 48, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 5.5, paddingRight: 11.5 },
  well: { width: 40, height: 37, alignItems: 'center', justifyContent: 'center' },
  devTitle: { fontFamily: f.bold, fontSize: 14, lineHeight: 16 },
  devLine: { fontFamily: f.mono, fontSize: 10, opacity: 0.8 },
});
