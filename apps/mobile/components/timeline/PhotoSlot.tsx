import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { Camera, ImageSquare, X } from 'phosphor-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { media, type Subject } from '@/lib/api';
import { alpha, r, type Tone } from '@/lib/tone';
import { c, f, radius } from '@/theme/app';
import { DotSays, type Tense } from '../TimeDot';
import { FormatPicker, FormatSheet } from './FormatPicker';
import { BAND_LOOK, type Stop } from './stops';

// The photo slot in the middle (the web's slot): empty, it asks for a face (Gallery, Camera, or one of our sample
// people); with a photo it shows the photo with a rough, free tint of the era while the timeline moves, or the
// developed picture (press and hold to see the photo before). The dot says what goes on here (Marcin, 03.12.2026): it
// waits beside the empty slot's line, develops the picture in the slot (sweeping toward the era), says "There you are"
// when it is back and says an error with its shake, never in red.
export function PhotoSlot({ w, h, photo, sampleName, result, before, onBefore, stop, subjects, onGallery, onCamera, onSample, onClear, busy, busyLine, onCancel, error, onDismissError, done, tense, format, onFormat, tone }: {
  w: number;
  h: number;
  photo: string | null;
  /** the sample person in the slot, if it is one of ours */
  sampleName?: string;
  result: string | null;
  before: boolean;
  onBefore: (b: boolean) => void;
  stop: Stop;
  subjects: Subject[];
  onGallery: () => void;
  onCamera: () => void;
  onSample: (s: Subject) => void;
  onClear: () => void;
  busy: boolean;
  /** what the dot says while it develops: "Going back to 1890…" */
  busyLine: string;
  /** the dot's line when a picture is back ("There you are, in 1890."), for about three seconds */
  done: string | null;
  /** the time of the stop: the dot's color and the face of what it says about it */
  tense: Tense;
  onCancel: () => void;
  error: string | null;
  onDismissError: () => void;
  format: string;
  onFormat: (id: string) => void;
  tone: Tone;
}) {
  // no mount and no outline (Marcin, 01.12.2026): the picture itself fills the slot, at the lg corner; what sits on it
  // (the X, the shape pill, the badges) stands 14 px in, so its corners are lg - 14
  const outer = r(radius.lg, tone);
  const onIt = Math.max(2, outer - 14);
  // the slot's ground is the web's (bg-line, the time's line tone), lighter than the panels around it
  const frame = { width: w, height: h, borderRadius: outer, overflow: 'hidden' as const, backgroundColor: tone.line };
  if (!photo) {
    return (
      <View style={[s.slot, frame]}>
        <View style={s.empty}>
          {/* the ask and the two ways in center in the room; the sample people stand at the slot's bottom (Marcin,
              03.12.2026) */}
          <View style={s.ways}>
          {/* the dot waits here for the photo, nudging */}
          <DotSays size="sm" mood="wait" style={s.ask}>Add a photo of a face, looking at the camera</DotSays>
          {/* on a phone the camera leads, the gallery is the second way (the web's phone slot) */}
          <View style={s.buttons}>
            <Pressable onPress={onCamera} style={[s.btn, { borderRadius: r(radius.md, tone), backgroundColor: tone.cta }]} accessibilityRole="button">
              <Camera size={18} color={c.text.onAccent} />
              <Text style={[s.btnText, { color: c.text.onAccent }]}>Camera</Text>
            </Pressable>
            <Pressable onPress={onGallery} style={[s.btn, { borderRadius: r(radius.md, tone), backgroundColor: tone.raised, borderColor: tone.lineStrong, borderWidth: 1.5 }]} accessibilityRole="button">
              <ImageSquare size={18} color={tone.ink} />
              <Text style={[s.btnText, { color: tone.ink }]}>Gallery</Text>
            </Pressable>
          </View>
          </View>
          <Text style={[s.or, { color: tone.muted }]}>or try it on our samples</Text>
          <View style={s.samples}>
            {subjects.map((p) => (
              <Pressable key={p.id} onPress={() => onSample(p)} accessibilityRole="button" accessibilityLabel={`Try it on ${p.name}, ${p.age}`}>
                <Image source={{ uri: media(`/examples/subjects/thumb/${p.id}.webp`) }} style={s.face} contentFit="cover" contentPosition="top" />
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    );
  }
  const showResult = !!result && !before;
  // the era's rough, free look while the timeline moves (the web's BAND_LOOK): RN filters on Android, where all of them
  // draw; iOS draws only brightness, so there the era's palette tint stands in
  const look = !showResult && stop.id !== 'now' ? BAND_LOOK[stop.band] : undefined;
  const tint = look && Platform.OS === 'ios' ? (stop.palette[0] ?? stop.context.color) : null;
  return (
    <View style={[s.slot, frame]}>
      <View style={StyleSheet.absoluteFill}>
      {/* a tap changes the photo (the web's "Change the photo"); press and hold shows the photo before */}
      <Pressable
        onPress={onGallery}
        onLongPress={() => result && onBefore(true)}
        onPressOut={() => onBefore(false)}
        delayLongPress={250}
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel={showResult ? `Developed as ${stop.name}. Tap to change the photo, press and hold to see it before.` : 'Change the photo'}
      >
        {/* the photo whole, never cropped (Marcin, 01.12.2026), in a slot as tall as the room; another shape shows
            the bands the model will fill hatched around the photo */}
        <FormatSheet value={format} frame={w / h} tone={tone}>
          <View collapsable={false} style={[StyleSheet.absoluteFill, look && Platform.OS === 'android' ? ({ filter: look.filter } as object) : null]}>
            <Image source={{ uri: showResult ? result! : photo }} style={StyleSheet.absoluteFill} contentFit="contain" transition={180} />
          </View>
          {tint && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: alpha(tint, 0.32) }]} />}
        </FormatSheet>
      </Pressable>
      </View>
      {/* the way out: an X that empties the slot and brings the sample people back */}
      <Pressable onPress={onClear} hitSlop={6} style={[s.clear, { backgroundColor: alpha(tone.bg, 0.7) }]} accessibilityRole="button" accessibilityLabel={sampleName ? 'Choose another person' : 'Remove the photo'}>
        <X size={18} color={tone.ink} weight="bold" />
      </Pressable>
      {!busy && <FormatPicker value={format} onChange={onFormat} tone={tone} />}
      {result && (
        <View pointerEvents="none" style={[s.badge, { backgroundColor: alpha(tone.bg, 0.75), borderRadius: onIt }]}>
          <Text style={[s.badgeText, { color: tone.ink }]}>{before ? 'Before' : 'Hold to compare'}</Text>
        </View>
      )}
      {busy && (
        <View style={[StyleSheet.absoluteFill, s.busy]}>
          <BlurView intensity={24} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: alpha(tone.bg, 0.35) }]} />
          {/* the dot leaves the axis and develops the picture here: its color sweeps through time toward the era (cold
              to warm into the past, warm to cold into the future), with a sonar ring */}
          <DotSays stay tense={tense} mood="loading" toward={tense} role="status" style={{ alignSelf: 'center' }}>
            {busyLine}
          </DotSays>
          <Text style={[s.busyText, { color: tone.ink }]}>about half a minute</Text>
          <Pressable onPress={onCancel} style={[s.cancel, { borderColor: tone.lineStrong, borderRadius: r(radius.md, tone) }]} accessibilityRole="button">
            <Text style={[s.cancelText, { color: tone.ink }]}>Cancel</Text>
          </Pressable>
        </View>
      )}
      {/* the dot says it: an error with a small shake, never red (red is the brand's); a tap puts it away */}
      {error && !busy && (
        <Pressable onPress={onDismissError} style={s.error} accessibilityHint="Tap to close">
          <DotSays stay float size="sm" mood="oops" role="alert">{error}</DotSays>
        </Pressable>
      )}
      {done && !busy && (
        <View pointerEvents="none" style={s.done}>
          <DotSays float tense={tense} mood="done" role="status" style={{ alignSelf: 'center' }}>{done}</DotSays>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  slot: {},
  // the samples a little above the slot's bottom edge (Marcin, 03.12.2026)
  empty: { flex: 1, alignItems: 'center', padding: 12, paddingBottom: 28, gap: 8 },
  ways: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', gap: 10 },
  ask: { alignSelf: 'center', marginBottom: 4 },
  buttons: { alignSelf: 'stretch', alignItems: 'center', gap: 8 },
  btn: { height: 44, width: '100%', maxWidth: 176, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontFamily: f.semibold, fontSize: 13 },
  or: { fontFamily: f.regular, fontSize: 12 },
  samples: { flexDirection: 'row', gap: 6 },
  face: { width: 44, height: 44, borderRadius: 22 },
  badge: { position: 'absolute', left: 14, top: 14, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { fontFamily: f.medium, fontSize: 12 },
  busy: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  busyText: { fontFamily: f.medium, fontSize: 12, opacity: 0.8 },
  clear: { position: 'absolute', top: 14, right: 14, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  cancel: { minHeight: 44, paddingHorizontal: 20, borderWidth: 1, justifyContent: 'center' },
  cancelText: { fontFamily: f.semibold, fontSize: 15 },
  // left of the X (44 px, 14 in), as the web's
  error: { position: 'absolute', left: 14, right: 68, top: 14 },
  // over the shape pill (44 high, 14 from the bottom)
  done: { position: 'absolute', left: 14, right: 14, bottom: 72, alignItems: 'center' },
});
