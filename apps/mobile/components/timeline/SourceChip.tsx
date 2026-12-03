import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { alpha } from '@/lib/tone';
import { f, radius } from '@/theme/app';
import { glyphOf, sourceOf, type Stop } from './stops';

// Where a vision comes from, at a glance (the web's SourceChip): the kind's glyph on a tint of its color, with
// "Film, 1982" beside it; `compact` shows the glyph alone (the readout on a phone).
export function SourceChip({ stop, compact = false }: { stop: Stop; compact?: boolean }) {
  const src = sourceOf(stop);
  const d = glyphOf(stop);
  if (!src || !d) return null;
  return (
    <View style={[s.chip, { backgroundColor: alpha(src.color, 0.16) }, compact && s.compact]} accessibilityLabel={src.label}>
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={src.color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <Path d={d} />
      </Svg>
      {!compact && <Text style={[s.text, { color: src.color }]}>{src.label}</Text>}
    </View>
  );
}
const s = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', borderRadius: radius.sm, paddingHorizontal: 7, paddingVertical: 3 },
  compact: { paddingHorizontal: 4, alignSelf: 'center' },
  text: { fontFamily: f.medium, fontSize: 12 },
});
