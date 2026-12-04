import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// The mobile app talks to the panel's API (timegennie/apps/app). One base URL, one token (Bearer, lib/auth.ts there).
// Dev: EXPO_PUBLIC_API_URL in .env.local (the panel's dev server, localhost inside the emulator via adb reverse).
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'https://app.timegennie.app').replace(/\/$/, '');
export const SITE_URL = (process.env.EXPO_PUBLIC_SITE_URL ?? 'https://timegennie.app').replace(/\/$/, '');
/** An example picture or any path the panel serves. */
export const media = (p: string) => (/^https?:/.test(p) ? p : `${API_URL}${p}`);

const TOKEN_KEY = 'timegennie.token';
let token: string | null = null;
export const getToken = () => token;
export async function loadToken() {
  token = await AsyncStorage.getItem(TOKEN_KEY).catch(() => null);
  return token;
}
export async function setToken(next: string | null) {
  token = next;
  if (next) await AsyncStorage.setItem(TOKEN_KEY, next).catch(() => {});
  else await AsyncStorage.removeItem(TOKEN_KEY).catch(() => {});
}

function headers(extra: Record<string, string> = {}) {
  return {
    Accept: 'application/json',
    'X-TimeGennie-Platform': Platform.OS,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { ...init, headers: headers((init.headers as Record<string, string>) ?? {}) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((body as { error?: string }).error ?? `Error ${res.status}`);
  return body as T;
}

// ── the timeline (api/mobile/timeline: the /timeline page's slim data, never the prompts) ──
export type Example = { src: string; thumb?: string; who: string; from?: number; age: number; preset: string; note: string };
export type Preset = { id: string; name: string; line: string };
/** a campaign effect a stop offers today (the panel's lib/eras/campaigns.ts): one at a time, on top of any preset */
export type Effect = { id: string; name: string; line: string; season?: string };
export type Stop = {
  id: string;
  name: string;
  line: string;
  label: string;
  x: number;
  band: string;
  palette: string[];
  free: boolean;
  presets: Preset[];
  effects: Effect[];
  madeIn?: number;
  fiction?: boolean;
  context: {
    band: string;
    color: string;
    medium: string;
    made: string;
    madeLine: string;
    people: string;
    region: string;
    mood: string;
    about: boolean;
    inspired?: { kind: string; made?: number; hint: string };
    examples: Example[];
  };
};
export type Subject = { id: string; label: string; name: string; age: number };
/** The campaign that holds the stage today (apps/app/src/components/promos.ts). */
export type Promo = {
  name: string; line: string; href: string; about: string; how: string;
  examples: { after: string; before: string; label: string; href: string }[];
  panel: string; dark: string; dark2: string; light: string; ink: string; soft: string;
  tag: string; word: string; chip: string; chipTitle: string; cta: string;
};
export type Timeline = { promo: Promo | null; stage: string | null; eras: Stop[]; bands: { id: string; name: string; width: number; color: string; side: 'past' | 'future' }[]; subjects: Subject[]; nowExamples: Example[] };

let cached: Promise<Timeline> | null = null;
export function loadTimeline(): Promise<Timeline> {
  cached ??= api<Timeline>('/api/mobile/timeline').catch((e) => {
    cached = null;
    throw e;
  });
  return cached;
}

// ── the account ──
export type Me = { guest?: true; email?: string; nickname?: string | null; avatar?: string | null; stardust?: number; credits?: number; freeStardustLeft?: number; freeStardustPerDay?: number; devLinks?: boolean };
export const getMe = () => api<Me>('/api/me');
export async function devSignIn(email: string) {
  const { token: t } = await api<{ token: string }>('/api/mobile/dev-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  await setToken(t);
}

// ── Develop (api/dev/develop): a dev server only for now, as on the web. A real edit on deAPI: costs real money. ──
export async function develop(o: { uri: string; era: string; preset: string; from: number; to: number; format?: string; fx?: string | null; signal?: AbortSignal }): Promise<Blob> {
  const fd = new FormData();
  fd.append('photo', { uri: o.uri, name: 'photo.jpg', type: 'image/jpeg' } as unknown as Blob);
  fd.append('era', o.era);
  fd.append('preset', o.preset);
  fd.append('from', String(o.from));
  fd.append('to', String(o.to));
  fd.append('format', o.format ?? 'feed');
  if (o.fx) fd.append('fx', o.fx);
  // the route takes only this machine's pages: through adb reverse the emulator is this machine
  const res = await fetch(`${API_URL}/api/dev/develop`, { method: 'POST', body: fd, signal: o.signal, headers: headers({ Origin: API_URL }) });
  if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? `Error ${res.status}`);
  return res.blob();
}
