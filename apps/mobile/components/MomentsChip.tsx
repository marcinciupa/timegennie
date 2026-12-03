import { router } from 'expo-router';
import { Plus } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { signedIn, useAccount } from '@/lib/account';
import { r, type Tone } from '@/lib/tone';
import { c, f, radius } from '@/theme/app';

// The Moments in the header, as the web's (Header.tsx MomentsChip): the currency's star in gold, the amount, and a plus
// in its own square. 32 high to the eye, 44 to the thumb. Signed out it is not shown.
export const STAR_PATH = 'M11.0732 0L14.0658 7.95525L22.002 11.1033L14.0658 14.0838L11.0742 22L7.9362 14.0838L0 11.1033L7.9362 7.95525L11.0732 0Z';
export function Star({ size = 14, color = c.accent.gold }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <Path d={STAR_PATH} fill={color} />
    </Svg>
  );
}

export function MomentsChip({ tone }: { tone: Tone }) {
  const { me } = useAccount();
  if (!signedIn(me)) return null;
  const outer = r(radius.md, tone);
  return (
    <Pressable onPress={() => router.navigate('/profile')} hitSlop={6} style={[s.chip, { backgroundColor: tone.raised, borderRadius: outer }]} accessibilityRole="button" accessibilityLabel={`${me?.stardust ?? 0} Moments`}>
      <Star />
      <Text style={[s.n, { color: tone.ink }]}>{me?.stardust ?? 0}</Text>
      <View style={[s.plus, { backgroundColor: tone.ink, borderRadius: Math.max(2, outer - 4) }]}>
        <Plus size={14} color={tone.bg} weight="bold" />
      </View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  chip: { height: 32, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 10, paddingRight: 4 },
  n: { fontFamily: f.semibold, fontSize: 14, fontVariant: ['tabular-nums'] },
  plus: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
});
