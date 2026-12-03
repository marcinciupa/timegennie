import * as Sharing from 'expo-sharing';

// Saving a picture to the phone's photos. The preview runs in Expo Go (family rule), which does not carry
// expo-media-library's native module on Android, so the module is loaded only when Save is pressed; where it is
// missing, the system share sheet does the job (it offers "Save to Photos" and Files), as NitroGennie's saveMedia.
export async function saveToPhotos(uri: string): Promise<'saved' | 'shared' | 'denied'> {
  try {
    const MediaLibrary = require('expo-media-library') as typeof import('expo-media-library');
    const perm = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
    if (!perm.granted) return 'denied';
    await MediaLibrary.saveToLibraryAsync(uri);
    return 'saved';
  } catch {
    await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', dialogTitle: 'Save your picture' });
    return 'shared';
  }
}
