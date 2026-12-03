import { Linking, Pressable, StyleSheet, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Tone } from '@/lib/tone';
import { f } from '@/theme/app';

// "Powered by deAPI" with deAPI's own logo (apps/app/src/components/DeapiLogo.tsx, its paths copied as they are: never
// redrawn), a bordered pill linking to deapi.ai, as the web's PoweredByDeapi (family rule: on every page).
const PATHS = [
  'M 23.899 26.311 L 25.051 25.18 L 25.051 22.246 L 29.095 22.246 L 29.095 19.984 L 25.051 19.984 L 25.051 17.131 L 29.095 17.131 L 29.095 14.87 L 25.051 14.87 L 25.051 12.017 L 29.095 12.017 L 29.095 9.755 L 25.051 9.755 L 25.051 6.821 L 23.899 5.69 L 20.91 5.69 L 20.91 3.116 L 18.606 1.81 L 18.606 5.689 L 15.699 5.689 L 15.699 0.163 L 15.412 0 L 13.684 0 L 13.396 0.163 L 13.396 5.689 L 10.489 5.689 L 10.489 1.81 L 8.186 3.116 L 8.186 5.69 L 5.196 5.69 L 4.044 6.821 L 4.044 9.755 L 0 9.755 L 0 12.017 L 4.044 12.017 L 4.044 14.87 L 0 14.87 L 0 17.131 L 4.044 17.131 L 4.044 19.984 L 0 19.984 L 0 22.246 L 4.044 22.246 L 4.044 25.18 L 5.196 26.311 L 8.186 26.311 L 8.186 28.884 L 10.489 30.19 L 10.489 26.311 L 13.396 26.311 L 13.396 31.837 L 13.684 32 L 15.412 32 L 15.699 31.837 L 15.699 26.311 L 18.606 26.311 L 18.606 30.19 L 20.91 28.884 L 20.91 26.311 L 23.899 26.311 Z M 6.348 24.049 L 6.348 7.951 L 22.747 7.951 L 22.747 24.048 L 6.348 24.049 Z M 17.986 9.729 L 20.889 9.729 L 11.105 22.27 L 8.202 22.27 L 17.986 9.729 Z',
  'M 37.654 21.069 L 37.654 15.26 L 39.762 13.176 L 43.814 13.176 L 45.021 14.198 L 45.021 8.848 L 47.723 8.848 L 47.723 23.153 L 45.185 23.153 L 45.185 21.61 L 43.609 23.153 L 39.762 23.153 L 37.654 21.069 Z M 43.365 20.909 L 45.023 19.246 L 45.023 16.641 L 43.631 15.419 L 41.135 15.419 L 40.357 16.2 L 40.357 20.129 L 41.135 20.911 L 43.365 20.909 Z',
  'M 49.976 21.11 L 49.976 15.259 L 52.084 13.175 L 57.834 13.175 L 59.963 15.259 L 59.963 19.046 L 52.677 19.046 L 52.677 20.33 L 53.332 20.991 L 56.668 20.991 L 57.282 20.37 L 57.282 19.849 L 59.942 19.849 L 59.942 21.15 L 57.916 23.154 L 52.043 23.154 L 49.976 21.11 Z M 57.26 17.204 L 57.26 16.042 L 56.564 15.34 L 53.371 15.34 L 52.676 16.042 L 52.676 17.204 L 57.26 17.204 Z',
  'M 66.019 9.128 L 68.557 9.128 L 73.796 23.153 L 70.971 23.153 L 69.805 20.049 L 64.771 20.049 L 63.604 23.153 L 60.78 23.153 L 66.019 9.128 Z M 69.193 17.803 L 67.289 12.475 L 67.248 12.475 L 65.407 17.803 L 69.193 17.803 Z',
  'M 75.227 9.128 L 84.211 9.128 L 86.401 11.293 L 86.401 16.2 L 84.191 18.386 L 78.01 18.386 L 78.01 23.153 L 75.227 23.153 L 75.227 9.128 Z M 82.944 16.1 L 83.66 15.399 L 83.66 12.112 L 82.944 11.409 L 78.012 11.409 L 78.012 16.1 L 82.944 16.1 Z',
  'M 88.55 9.128 L 91.333 9.128 L 91.333 23.153 L 88.55 23.153 L 88.55 9.128 Z',
];

export function PoweredByDeapi({ tone }: { tone: Tone }) {
  return (
    <Pressable onPress={() => Linking.openURL('https://deapi.ai')} style={[s.pill, { borderColor: tone.lineStrong }]} accessibilityRole="link" accessibilityLabel="Powered by deAPI">
      <Text style={[s.text, { color: tone.muted }]}>Powered by</Text>
      <Svg width={57} height={20} viewBox="0 0 91.333 32">
        {PATHS.map((d) => (
          <Path key={d.slice(0, 12)} d={d} fill="#FFBA00" />
        ))}
      </Svg>
    </Pressable>
  );
}
const s = StyleSheet.create({
  pill: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderWidth: 1, borderRadius: 22, marginVertical: 12 },
  text: { fontFamily: f.medium, fontSize: 12 },
});
