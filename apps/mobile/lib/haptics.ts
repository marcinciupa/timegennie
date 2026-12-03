import * as Haptics from 'expo-haptics';

// One tick per era passed on the timeline, a firmer one when it settles (the web's ruler haptics, 30.11.2026).
export const tick = () => Haptics.selectionAsync().catch(() => {});
export const settle = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
