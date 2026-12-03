import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { DownloadSimple, ShareNetwork, Trash, X } from 'phosphor-react-native';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { settle } from '@/lib/haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NOW_TONE } from '@/components/Screen';
import { remove, useAlbum } from '@/lib/album';
import { saveToPhotos } from '@/lib/saveMedia';
import { f } from '@/theme/app';

// One developed picture, full screen: save it to the phone's photos, share it, or remove it from the album.
const t = NOW_TONE;

export default function Picture() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const it = useAlbum().find((i) => i.id === id);
  const insets = useSafeAreaInsets();
  const [note, setNote] = useState<string | null>(null);
  if (!it) return <View style={s.screen} />;
  const save = async () => {
    const how = await saveToPhotos(it.uri);
    if (how === 'denied') return setNote('Allow TimeGennie to add to your photos in Settings.');
    if (how === 'saved') {
      settle();
      setNote('Saved to your photos');
    }
  };
  const actions = [
    { label: 'Save', Icon: DownloadSimple, on: save },
    { label: 'Share', Icon: ShareNetwork, on: () => Sharing.shareAsync(it.uri, { mimeType: 'image/jpeg' }) },
    {
      label: 'Remove',
      Icon: Trash,
      // removing cannot be undone: the picture lives only on this phone
      on: () =>
        Alert.alert('Remove this picture?', 'It is kept only on this phone, so it cannot be brought back.', [
          { text: 'Keep it', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: async () => (await remove(it.id), router.back()) },
        ]),
    },
  ];
  return (
    <View style={[s.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
      <View style={s.top}>
        <View>
          <Text style={s.year}>{it.label}</Text>
          <Text style={s.name}>{it.eraName}</Text>
        </View>
        <Pressable onPress={() => router.back()} style={s.round} accessibilityRole="button" accessibilityLabel="Close">
          <X size={20} color={t.ink} />
        </Pressable>
      </View>
      <Image source={{ uri: it.uri }} style={{ flex: 1 }} contentFit="contain" />
      {note && <Text style={s.note}>{note}</Text>}
      <View style={s.actions}>
        {actions.map(({ label, Icon, on }) => (
          <Pressable key={label} onPress={on} style={s.action} accessibilityRole="button" accessibilityLabel={label}>
            <View style={s.round}>
              <Icon size={22} color={t.ink} />
            </View>
            <Text style={s.actionText}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  year: { fontFamily: f.mono, fontSize: 13, color: t.muted },
  name: { fontFamily: f.title, fontSize: 26, color: t.ink },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: t.raised, alignItems: 'center', justifyContent: 'center' },
  note: { fontFamily: f.medium, fontSize: 13, color: t.ink, textAlign: 'center', marginTop: 8 },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: 36, paddingTop: 12 },
  action: { alignItems: 'center', gap: 6 },
  actionText: { fontFamily: f.medium, fontSize: 12, color: t.muted },
});
