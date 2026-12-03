import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { tick } from '@/lib/haptics';
import type { Tone } from '@/lib/tone';
import { f } from '@/theme/app';

// The age dials beside the photo, as on the web (apps/app/src/app/timeline/TimeMachine.tsx AgeDial): a thin rail 20 px
// shorter than the photo at each end, a notch and a number every twenty years on the side away from the photo, the
// rail filled up to the value, our estimate as a thicker notch in ink, and the value in a pentagon marker outside the
// rail, pointing at it. Drag or tap along the rail (5 to 95 in steps of 5); grabbed by the marker, it keeps its offset
// from the finger; a tap on the set value without dragging empties the dial again. Under the rail one fixed line, the
// note, so the rail never jumps.
const MIN = 5;
const MAX = 95;
const SCALE = [20, 40, 60, 80];
const W = 44;
const MARK_W = 32;
const MARK_H = 20;

export function AgeDial({ label, value, mark, onChange, onClear, note, tone, side, accent, height }: { label: string; value: number | null; mark?: number; onChange: (a: number) => void; onClear?: () => void; note?: string; tone: Tone; side: 'left' | 'right'; accent?: boolean; height: number }) {
  const [h, setH] = useState(1);
  const grab = useRef(0);
  const tap = useRef({ clear: false, moved: false, y: 0 });
  const last = useRef<number | null>(value);
  const ageAt = (ly: number) => Math.round(Math.min(MAX, Math.max(MIN, MIN + (1 - ly / h) * (MAX - MIN))) / 5) * 5;
  const set = (a: number) => {
    const v = Math.min(MAX, Math.max(MIN, a));
    if (v !== last.current) {
      last.current = v;
      tick();
      onChange(v);
    }
  };
  const y = (a: number) => (1 - (a - MIN) / (MAX - MIN)) * h;
  const grant = (e: GestureResponderEvent) => {
    const ly = e.nativeEvent.locationY;
    const a = ageAt(ly);
    const onMarker = value !== null && Math.abs(ly - y(value)) <= 22;
    grab.current = onMarker && value !== null ? value - a : 0;
    last.current = value;
    tap.current = { clear: !!onClear && value !== null && (onMarker || a === value), moved: false, y: e.nativeEvent.pageY };
    if (!tap.current.clear) set(a + grab.current);
  };
  const move = (e: GestureResponderEvent) => {
    if (!tap.current.moved && Math.abs(e.nativeEvent.pageY - tap.current.y) < 4) return;
    tap.current.moved = true;
    set(ageAt(e.nativeEvent.locationY) + grab.current);
  };
  const release = () => {
    if (tap.current.clear && !tap.current.moved) {
      last.current = null;
      onClear?.();
    }
    tap.current = { clear: false, moved: false, y: 0 };
    grab.current = 0;
  };
  const toward = side === 'left' ? { right: 2 } : { left: 2 };
  // the texts over and under the rail hang outward, flush with the scale's numbers (Marcin, 01.12.2026): the left
  // dial's to the left, the right dial's to the right
  const edge = side === 'left' ? s.toLeft : s.toRight;
  return (
    <View style={[s.col, { height: Math.max(120, height - 40) }]}>
      <Text style={[s.label, edge, { color: tone.muted }]} numberOfLines={2}>
        {label}
      </Text>
      <View
        style={s.rail}
        onLayout={(e: LayoutChangeEvent) => setH(Math.max(1, e.nativeEvent.layout.height))}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={grant}
        onResponderMove={move}
        onResponderRelease={release}
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: MIN, max: MAX, now: value ?? undefined, text: value === null ? 'Not set' : String(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          const v = value ?? mark ?? 30;
          onChange(value === null ? v : Math.min(MAX, Math.max(MIN, v + (e.nativeEvent.actionName === 'increment' ? 5 : -5))));
        }}
      >
        <View pointerEvents="none" style={[s.line, { backgroundColor: tone.line }]} />
        {SCALE.map((a) => (
          <View key={a} pointerEvents="none" style={[s.anchor, { top: y(a) }]}>
            <View style={[s.notch, { backgroundColor: tone.mutedSurface }, toward]} />
            <Text style={[s.num, { color: tone.muted }, side === 'left' ? { right: 16, textAlign: 'right' } : { left: 16 }]}>{a}</Text>
          </View>
        ))}
        {value !== null && <View pointerEvents="none" style={[s.fill, { top: y(value), backgroundColor: accent ? tone.cta : tone.mutedSurface }]} />}
        {mark !== undefined && (
          <View pointerEvents="none" style={[s.anchor, { top: y(mark) }]}>
            <View style={[s.estimate, { backgroundColor: tone.ink }, toward]} />
          </View>
        )}
        {value !== null && (
          <View pointerEvents="none" style={[s.anchor, { top: y(value) }]}>
            <View style={[s.marker, toward]}>
              <Svg width={MARK_W} height={MARK_H} style={StyleSheet.absoluteFill}>
                <Polygon
                  points={side === 'left' ? `0,0 ${MARK_W * 0.7},0 ${MARK_W},${MARK_H / 2} ${MARK_W * 0.7},${MARK_H} 0,${MARK_H}` : `${MARK_W * 0.3},0 ${MARK_W},0 ${MARK_W},${MARK_H} ${MARK_W * 0.3},${MARK_H} 0,${MARK_H / 2}`}
                  fill={accent ? tone.cta : tone.ink}
                />
              </Svg>
              <Text style={[s.value, { color: tone.bg }, side === 'left' ? { paddingLeft: 4 } : { paddingRight: 4, textAlign: 'right' }]}>{value}</Text>
            </View>
          </View>
        )}
      </View>
      <Text style={[s.note, edge, { color: tone.muted }]} numberOfLines={1}>
        {note ?? ''}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  col: { width: W, alignItems: 'center', gap: 8 },
  label: { height: 24, width: W + 20, fontFamily: f.semibold, fontSize: 10, lineHeight: 12, letterSpacing: 0.6, textTransform: 'uppercase', textAlignVertical: 'bottom' },
  // the numbers reach 14 px past the column (W / 2 + 16 + their 20 px), so the texts start or end there
  toLeft: { alignSelf: 'flex-start', marginLeft: -14, textAlign: 'left' },
  toRight: { alignSelf: 'flex-end', marginRight: -14, textAlign: 'right' },
  rail: { flex: 1, width: W, alignItems: 'center' },
  line: { position: 'absolute', top: 0, bottom: 0, width: 4, borderRadius: 2 },
  fill: { position: 'absolute', bottom: 0, width: 4, borderRadius: 2 },
  anchor: { position: 'absolute', left: W / 2, width: 0, height: 0 },
  notch: { position: 'absolute', top: -0.5, width: 10, height: 1 },
  num: { position: 'absolute', top: -6, width: 20, fontFamily: f.mono, fontSize: 9, lineHeight: 12 },
  estimate: { position: 'absolute', top: -1, width: 10, height: 2, borderRadius: 1 },
  marker: { position: 'absolute', top: -MARK_H / 2, width: MARK_W, height: MARK_H, justifyContent: 'center' },
  value: { fontFamily: f.monoBold, fontSize: 10 },
  note: { height: 12, width: W + 40, fontFamily: f.regular, fontSize: 10, lineHeight: 12, marginTop: -2 },
});
