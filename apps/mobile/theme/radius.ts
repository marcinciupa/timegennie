// TimeGennie design system: corner radii. FIRST PROPOSAL for Marcin.
// Soft-cornered paper (cards, the photo's frame) and round machine parts (the playhead knob, the age dial, pills).
// Concentric rule: inner radius = outer radius - the gap, picked from this scale.
export const radius = { xs: 3, sm: 6, md: 10, lg: 14, xl: 18, '2xl': 22, '3xl': 28, pill: 999 } as const;
export type Radius = typeof radius;
