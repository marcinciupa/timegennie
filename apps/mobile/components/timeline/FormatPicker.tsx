import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, Line, Pattern, Rect } from 'react-native-svg';
import { FORMATS, formatOf, type Format } from '@/lib/formats';
import { alpha, r, type Tone } from '@/lib/tone';
import { c, f, radius } from '@/theme/app';

// The picture's shape for where it will be posted, as the web's FormatPicker (Marcin, 30.11.2026): one pill in the
// photo's corner (the shape drawn and its ratio, 44 px), opening a list above it where each shape is drawn, not only
// named (family rule "Settings are shown, not only named"). FormatSheet shows the shape around the photo.

/** A shape drawn at its own ratio, inside a square of `size`. */
export function FormatGlyph({ format, size = 20, color }: { format: Format; size?: number; color: string }) {
  const [w, h] = format.ratio;
  const k = (size - 4) / Math.max(w, h);
  return (
    <Svg width={size} height={size}>
      <Rect x={(size - w * k) / 2} y={(size - h * k) / 2} width={w * k} height={h * k} rx={1.5} stroke={color} strokeWidth={1.5} fill="none" />
    </Svg>
  );
}

export function FormatPicker({ value, onChange, tone }: { value: string; onChange: (id: string) => void; tone: Tone }) {
  const [open, setOpen] = useState<{ x: number; bottom: number } | null>(null);
  const pill = useRef<View>(null);
  const { height } = useWindowDimensions();
  const cur = formatOf(value);
  const show = () => pill.current?.measureInWindow((x, y) => setOpen({ x, bottom: height - y + 8 }));
  return (
    <>
      <View ref={pill} collapsable={false} style={s.anchor}>
        <Pressable onPress={show} style={[s.pill, { backgroundColor: alpha(tone.ink, 0.72) }]} accessibilityRole="button" accessibilityLabel={`Shape: ${cur.name}, ${cur.ratio.join(':')}`} accessibilityState={{ expanded: !!open }}>
          <FormatGlyph format={cur} color={tone.bg} />
          <Text style={[s.pillText, { color: tone.bg }]}>{cur.ratio.join(':')}</Text>
        </Pressable>
      </View>
      <Modal visible={!!open} transparent animationType="fade" onRequestClose={() => setOpen(null)} statusBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(null)} accessibilityLabel="Close" />
        {open && (
          <View style={[s.list, { left: open.x, bottom: open.bottom, maxHeight: height - open.bottom - 120, backgroundColor: tone.raised, borderColor: tone.line, borderRadius: r(radius.lg, tone) }]} accessibilityRole="radiogroup" accessibilityLabel="Shape of the picture">
            <ScrollView contentContainerStyle={{ padding: 6 }}>
              {FORMATS.map((x) => {
                const on = x.id === cur.id;
                return (
                  <Pressable
                    key={x.id}
                    onPress={() => {
                      onChange(x.id);
                      setOpen(null);
                    }}
                    style={[s.row, { borderRadius: Math.max(2, r(radius.lg, tone) - 6) }, on && { backgroundColor: c.select.bg }]}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${x.name}, ${x.ratio.join(':')}. ${x.use}`}
                  >
                    <FormatGlyph format={x} size={26} color={on ? c.select.ink : tone.ink} />
                    <View style={{ flex: 1 }}>
                      <View style={s.nameRow}>
                        <Text style={[s.name, { color: on ? c.select.ink : tone.ink }]}>{x.name}</Text>
                        <Text style={[s.ratio, { color: on ? c.select.ink : tone.ink }]}>{x.ratio.join(':')}</Text>
                      </View>
                      <Text style={[s.use, { color: on ? c.select.ink : tone.ink }]}>{x.use}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}
      </Modal>
    </>
  );
}

/** The picture's shape inside the slot (`frame`: the slot's width / height): the edit model keeps the whole photo and
 *  draws the rest of the scene to fill the shape, so the photo shows whole and the bands the model will fill are
 *  hatched. The feed post (the default, 4:5) fills the slot as it is. */
export function FormatSheet({ value, frame, children, tone }: { value: string; frame: number; children: React.ReactNode; tone: Tone }) {
  const [w, h] = formatOf(value).ratio;
  if (w * 5 === h * 4) return <>{children}</>;
  const wider = w / h > frame;
  return (
    <View style={[StyleSheet.absoluteFill, s.sheet, { backgroundColor: tone.raised }]}>
      <View style={[wider ? { width: '100%' } : { height: '100%' }, { aspectRatio: w / h, overflow: 'hidden', borderRadius: 2, backgroundColor: tone.line }]}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
          <Defs>
            <Pattern id="hatch" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <Line x1={0} y1={0} x2={0} y2={7} stroke={alpha(tone.ink, 0.14)} strokeWidth={1} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#hatch)" />
        </Svg>
        {children}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  anchor: { position: 'absolute', left: 14, bottom: 14 },
  pill: { height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 12, paddingRight: 14 },
  pillText: { fontFamily: f.monoBold, fontSize: 12 },
  list: { position: 'absolute', width: 240, borderWidth: 1, overflow: 'hidden', elevation: 12, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, paddingVertical: 8, minHeight: 48 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  name: { fontFamily: f.semibold, fontSize: 13 },
  ratio: { fontFamily: f.mono, fontSize: 11, opacity: 0.7 },
  use: { fontFamily: f.regular, fontSize: 11, lineHeight: 16, opacity: 0.75 },
  sheet: { alignItems: 'center', justifyContent: 'center' },
});
