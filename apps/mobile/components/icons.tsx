// First-level tab glyphs, as on the web (apps/app/src/components/tabIcons.tsx): Phosphor in its light weight, and
// TimeGennie's own easel for the Exhibition, drawn in Phosphor's light weight (the 256 grid, a 12 stroke).
import { Article, ClockCounterClockwise, ImagesSquare, UserCircle } from 'phosphor-react-native';
import Svg, { Path, Rect } from 'react-native-svg';

export function Easel({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M128 24v20" />
      <Rect x={60} y={44} width={136} height={104} rx={8} />
      <Path d="M44 148h168" />
      <Path d="M100 148 68 232" />
      <Path d="M156 148l32 84" />
      <Path d="M128 148v64" />
    </Svg>
  );
}

export type Glyph = 'exhibition' | 'blog' | 'timeline' | 'album' | 'profile';
export function TabGlyph({ name, size = 24, color }: { name: Glyph; size?: number; color: string }) {
  if (name === 'exhibition') return <Easel size={size} color={color} />;
  const Icon = { blog: Article, timeline: ClockCounterClockwise, album: ImagesSquare, profile: UserCircle }[name];
  return <Icon size={size} color={color} weight={name === 'timeline' ? 'regular' : 'light'} />;
}
