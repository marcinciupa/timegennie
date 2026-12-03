import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
// The picture's shapes from their one source (the panel's lib/eras/formats.ts, client-safe, no imports).
import { DEFAULT_FORMAT, FORMATS, formatOf, type Format } from '../../app/src/lib/eras/formats';

export { DEFAULT_FORMAT, FORMATS, formatOf, type Format };

// the chosen shape, remembered on this phone (the web's tg-format)
const KEY = 'tg-format';
export function useFormat(): [string, (id: string) => void] {
  const [format, set] = useState(DEFAULT_FORMAT);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && FORMATS.some((x) => x.id === v) && set(v), () => {});
  }, []);
  return [
    format,
    (id: string) => {
      set(id);
      AsyncStorage.setItem(KEY, id).catch(() => {});
    },
  ];
}
