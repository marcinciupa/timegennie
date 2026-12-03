import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, PanResponder, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { alpha, r, type Tone } from '@/lib/tone';
import { radius } from '@/theme/app';

// A drawer that slides in from the side of the Timeline, as the web's phone drawers (TimeMachine.tsx, About and
// Examples): min(86 % of the screen, 360 px) wide, the raised paper, rounded on its inner side, 200 ms. It lives inside
// the part of the screen above the presets, so the presets, Develop and the timeline stay in view and in reach
// (Marcin, 01.12.2026). A tap beside it, the back button or a swipe back toward its side closes it.
export function SideDrawer({ side, open, onClose, tone, label, children }: { side: 'left' | 'right'; open: boolean; onClose: () => void; tone: Tone; label: string; children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const w = Math.min(width * 0.86, 360);
  const out = side === 'left' ? -w - 24 : w + 24;
  const x = useRef(new Animated.Value(out)).current;
  const [shown, setShown] = useState(open);
  useEffect(() => {
    if (open) setShown(true);
    Animated.timing(x, { toValue: open ? 0 : out, duration: 200, useNativeDriver: true }).start(({ finished }) => finished && !open && setShown(false));
  }, [open, out, x]);
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => (onClose(), true));
    return () => sub.remove();
  }, [open, onClose]);
  // a swipe back toward its own side closes it
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 1.6 && (side === 'left' ? g.dx < 0 : g.dx > 0),
      onPanResponderMove: (_, g) => x.setValue(side === 'left' ? Math.min(0, g.dx) : Math.max(0, g.dx)),
      onPanResponderRelease: (_, g) => (Math.abs(g.dx) > 60 ? onClose() : Animated.timing(x, { toValue: 0, duration: 150, useNativeDriver: true }).start()),
    }),
  ).current;
  if (!shown) return null;
  const rr = r(radius.xl, tone);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: alpha('#000000', 0.25) }]} onPress={onClose} accessibilityLabel="Close" />
      <Animated.View
        {...pan.panHandlers}
        accessibilityViewIsModal
        accessibilityLabel={label}
        style={[
          s.drawer,
          { width: w, backgroundColor: tone.raised, transform: [{ translateX: x }] },
          side === 'left' ? { left: 0, borderTopRightRadius: rr, borderBottomRightRadius: rr } : { right: 0, borderTopLeftRadius: rr, borderBottomLeftRadius: rr },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  drawer: { position: 'absolute', top: 0, bottom: 0, padding: 16, paddingTop: 12, shadowColor: '#14120F', shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 12 }, elevation: 12 },
});
