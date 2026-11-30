// Basekit design system: spacing, on Tailwind's 4 px grid (the names are what the web's utilities expect).
export const spacing = { '0.5': 2, '1': 4, '2': 8, '3': 12, '4': 16, '6': 24, '8': 32, '12': 48, '16': 64, '24': 96 } as const;
export type Spacing = typeof spacing;
export type SpacingKey = keyof Spacing;
