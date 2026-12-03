import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { useEffect, useState } from 'react';

// My album: the pictures developed on this phone. They stay on the device (personal data, family rule): the file in
// the app's documents, the list in AsyncStorage. The server's own library comes with the real pipeline (jobs, credits).
export type AlbumItem = { id: string; uri: string; era: string; eraName: string; label: string; preset: string; at: number };

const KEY = 'timegennie.album';
let items: AlbumItem[] = [];
let loaded = false;
const subs = new Set<(i: AlbumItem[]) => void>();
const emit = () => subs.forEach((s) => s(items));

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    items = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');
  } catch {
    items = [];
  }
  emit();
}
const save = () => AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});

const toBase64 = (blob: Blob) =>
  new Promise<string>((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => fail(r.error);
    r.readAsDataURL(blob);
  });

/** Keeps a developed picture on the phone and returns its file URI. */
export async function keep(blob: Blob, meta: Omit<AlbumItem, 'id' | 'uri' | 'at'>): Promise<AlbumItem> {
  await load();
  const dir = new Directory(Paths.document, 'album');
  if (!dir.exists) dir.create({ intermediates: true });
  const id = `${Date.now().toString(36)}-${meta.era}`;
  const file = new File(dir, `${id}.jpg`);
  file.write(await toBase64(blob), { encoding: 'base64' });
  const item = { ...meta, id, uri: file.uri, at: Date.now() };
  items = [item, ...items];
  await save();
  emit();
  return item;
}

export async function remove(id: string) {
  const it = items.find((i) => i.id === id);
  if (it) {
    try {
      new File(it.uri).delete();
    } catch {
      /* already gone */
    }
  }
  items = items.filter((i) => i.id !== id);
  await save();
  emit();
}

export function useAlbum() {
  const [list, setList] = useState(items);
  useEffect(() => {
    subs.add(setList);
    load();
    return () => void subs.delete(setList);
  }, []);
  return list;
}
