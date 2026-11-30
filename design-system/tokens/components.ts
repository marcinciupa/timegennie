// TimeGennie design system: component metrics (web globals.css and the mobile ui components). FIRST PROPOSAL.
import { radius } from './radius';

export const components = {
  // Buttons are pills with a 1.5 px ink edge; the main one is filled playhead red and sinks 1 px when pressed.
  button: {
    small: { height: 36, paddingX: 16, fontSize: 14, icon: 18, gap: 8, radius: radius.pill, border: 1.5 },
    large: { height: 52, paddingX: 24, fontSize: 16, icon: 22, gap: 10, radius: radius.pill, border: 1.5 },
    // 44 px: the family's minimum touch target on a phone
    icon: { size: 44, icon: 20, radius: radius.pill },
  },
  seg: { padding: 4, gap: 2, radius: radius.pill, item: { paddingX: 14, paddingY: 8, fontSize: 14, radius: radius.pill } },
  // Chips are archive index tabs: rounded top corners only (radius.sm), square at the bottom, sitting on a line.
  chip: { paddingX: 12, paddingY: 6, fontSize: 13, gap: 6, radius: radius.sm, icon: 16, shape: 'index-tab' },
  /** the currency amount in the header */
  balanceChip: { height: 36, paddingX: 12, gap: 8, star: 14, fontSize: 14, radius: radius.pill },

  // this app's own
  /** the photo slot above the timeline: a paper mount around the picture (concentric: 14 - 8 = 6) */
  photoSlot: { padding: 8, radius: radius.lg, innerRadius: radius.sm, maxHeightVh: 46 },
  /** the full-width timeline */
  timeline: {
    height: 88,
    bandHeight: 10,
    tickMajor: 18,
    tickMinor: 8,
    playheadWidth: 2,
    knob: 28,
    // past to the left, the future to the right (tokens/eras.ts NOW_AT)
    nowAt: 0.57,
  },
  /** a preset card under the timeline (concentric: 14 - 6 = 8, the closest step that is not larger: 6) */
  // a fixed height (name on one line, the line clamped to two): the row never jumps when the era changes
  preset: { width: 112, height: 136, thumb: 72, padding: 6, radius: radius.lg, thumbRadius: radius.sm, phone: { width: 92, height: 92, thumb: 56 } },
  /** the age dial beside the photo */
  ageSlider: { width: 44, track: 4, knob: 24, min: 1, max: 100 },
} as const;

export type Components = typeof components;
