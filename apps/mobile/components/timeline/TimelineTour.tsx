import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, type RefObject } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alpha, r, type Tone } from '@/lib/tone';
import { f, radius } from '@/theme/app';
import { DotSpot, TENSE, lineFace, type DotMood, type Tense } from '../TimeDot';

// The first trip, told quietly, as the web's TimelineTour (Marcin, 30.11.2026: a simple onboarding, discreet, never in
// the way, and one that can be turned off). Five small cards, one at a time, each beside the thing it is about: the
// photo, the timeline, the looks, the age, Develop. No backdrop and nothing blocked: the screen works as usual under it
// (the overlay lets every touch through), and doing the step moves the tour on by itself (the Timeline decides when).
// "Skip tour" turns it off for good on this phone; "Take the tour" in the time's card brings it back.
// The dot guides it (Marcin, 03.12.2026, the web's tour): the card is the dot's trail, the one dot (TimeDot) leaves Now
// on the axis and lights up in the trail's round end; each step it goes out and lights up anew with the step's mood,
// and after the last it goes home to the axis. Each line speaks in its time: the ruler's step says the past in the
// past's serif and the future in the future's face.
type Line = { text: string; tense?: Tense };
export type TourStep = { id: TourTarget; lines: Line[]; place: 'top' | 'bottom'; align?: 'start'; tense?: Tense; mood?: DotMood };
export type TourTarget = 'photo' | 'ruler' | 'presets' | 'age' | 'develop';

export const TOUR: TourStep[] = [
  { id: 'photo', lines: [{ text: 'Start with a photo of your face, looking at the camera. Or borrow one of our sample people.' }], place: 'top', mood: 'wait' },
  {
    id: 'ruler',
    lines: [
      { text: 'Drag the timeline to travel. Pinch it to see more or less.' },
      { text: 'Left: cave walls, oil and the first photographs.', tense: 'past' },
      { text: 'Right: the futures people dreamed up.', tense: 'future' },
    ],
    place: 'top',
    align: 'start',
  },
  { id: 'presets', lines: [{ text: 'Each time has a few looks. Pick one; the examples show it on our sample people.' }], place: 'top', align: 'start' },
  { id: 'age', lines: [{ text: 'Older or younger? Set the age to show; leave it at the same age to stay as you are.' }], place: 'top', mood: 'hmm' },
  { id: 'develop', lines: [{ text: 'Press Develop when it looks right. You always see the price first.' }], place: 'top', mood: 'wait' },
];
const says = (s: TourStep) => s.lines.map((l) => l.text).join(' ');

const KEY = 'tg-tour';
export const tourIsNew = async () => !(await AsyncStorage.getItem(KEY).catch(() => 'off'));
export const setTourOff = () => AsyncStorage.setItem(KEY, 'off').catch(() => {});
export const setTourOn = () => AsyncStorage.removeItem(KEY).catch(() => {});

const W = 272;
const GAP = 12;
type Box = { x: number; y: number; w: number; h: number };

export function TimelineTour({ step, targets, onNext, onSkip, tone }: { step: number; targets: Record<TourTarget, RefObject<View | null>>; onNext: () => void; onSkip: () => void; tone: Tone }) {
  const s = TOUR[step];
  const { width: vw, height: vh } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [box, setBox] = useState<Box | null>(null);
  const [h, setH] = useState(120);

  // beside its target, kept on screen; it follows the layout as it changes (the web re-places it every 400 ms)
  useEffect(() => {
    if (!s) return;
    const place = () =>
      targets[s.id].current?.measureInWindow((x, y, w, hh) => {
        if (!w) return;
        setBox((b) => (b && b.x === x && b.y === y && b.w === w && b.h === hh ? b : { x, y, w, h: hh }));
      });
    place();
    const id = setInterval(place, 400);
    AccessibilityInfo.announceForAccessibility(says(s));
    return () => clearInterval(id);
  }, [s, targets]);

  if (!s || !box) return null;
  const w = Math.min(W, vw - 32);
  const top = insets.top + 68;
  // a target taller than the room above it (the photo slot on a phone): the card sits inside its top edge
  const inside = box.y - h - GAP < top;
  const x = Math.min(vw - w - 16, Math.max(16, s.align === 'start' ? box.x + 16 : box.x + box.w / 2 - w / 2));
  // inside: as high as the header lets it, so it overlaps only the slot's top line, never its buttons (the web's
  // low-resolution review: inside, it hid Gallery)
  const y = Math.min(vh - h - 16, inside ? top : box.y - h - GAP);
  const last = step === TOUR.length - 1;
  const tense = s.tense ?? 'now';
  // the card is the dot's trail (every word of the dot looks the same): the dot in its round end (its middle the
  // corner's center, 20 px in and down), the lines and the buttons flush to the dot, a hairline in its time at the foot
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View
        onLayout={(e) => setH(e.nativeEvent.layout.height)}
        style={[s2.card, { left: x, top: y, width: w }]}
        accessibilityRole="alert"
        accessibilityLabel={`Tour, step ${step + 1} of ${TOUR.length}. ${says(s)}`}
      >
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, s2.ground]} />
        <View pointerEvents="none" style={[s2.hair, { backgroundColor: alpha(TENSE[tense], 0.5) }]} />
        {/* a new spot each step: the dot goes out at the last one and lights up here */}
        <DotSpot key={step} rank={3} tense={tense} mood={s.mood ?? 'idle'} lean={false} style={{ marginTop: 6 }} />
        <View style={s2.body}>
          {s.lines.map((l) => (
            <Text key={l.text} style={[lineFace(l.tense ?? 'now'), { color: INK }]}>
              {l.text}
            </Text>
          ))}
          <View style={s2.row}>
            <Text style={s2.count}>
              {step + 1} / {TOUR.length}
            </Text>
            <View style={s2.buttons}>
              {/* out of the way, small and muted: turns the tour off; "Take the tour" in the time's card brings it back */}
              <Pressable onPress={onSkip} style={s2.skip} accessibilityRole="button">
                <Text style={s2.skipText}>Skip tour</Text>
              </Pressable>
              <Pressable onPress={onNext} style={[s2.next, { borderRadius: Math.max(2, r(radius.md, tone)) }]} accessibilityRole="button">
                <Text style={s2.nextText}>{last ? 'Done' : 'Next'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const INK = '#F1EDE6';
const s2 = StyleSheet.create({
  card: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingTop: 9, paddingBottom: 3, paddingLeft: 15, paddingRight: 16 },
  // the trail's ground: the round end holds the dot (20 px corner), the far end cut almost square (5 px)
  ground: { backgroundColor: 'rgba(10, 10, 10, 0.86)', borderTopLeftRadius: 20, borderBottomLeftRadius: 20, borderTopRightRadius: 5, borderBottomRightRadius: 5, elevation: 16, shadowColor: '#000', shadowOpacity: 0.8, shadowRadius: 14, shadowOffset: { width: 0, height: 10 } },
  hair: { position: 'absolute', left: 20, right: 10, bottom: 0, height: 1 },
  body: { flex: 1, minWidth: 0, gap: 4 },
  row: { marginTop: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  count: { fontFamily: f.mono, fontSize: 11, color: 'rgba(241, 237, 230, 0.6)' },
  buttons: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  skip: { height: 44, paddingHorizontal: 8, justifyContent: 'center' },
  skipText: { fontFamily: f.regular, fontSize: 12, color: 'rgba(241, 237, 230, 0.6)' },
  next: { height: 44, paddingHorizontal: 14, borderWidth: 1.5, borderColor: 'rgba(241, 237, 230, 0.35)', justifyContent: 'center' },
  nextText: { fontFamily: f.semibold, fontSize: 12, color: INK },
});
