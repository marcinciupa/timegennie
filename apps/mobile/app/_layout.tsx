// TimeGennie's type, as on the web (design-system/tokens/typography.ts and apps/app/src/app/layout.tsx): Instrument
// Serif for titles of the past and now, Saira Condensed for the future's titles (and "Gennie"), Hanken Grotesk for
// text, JetBrains Mono for years and numbers.
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk';
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { SairaCondensed_400Regular, SairaCondensed_500Medium } from '@expo-google-fonts/saira-condensed';
import { JetBrainsMono_500Medium, JetBrainsMono_700Bold, useFonts } from '@expo-google-fonts/jetbrains-mono';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { AccountProvider } from '@/lib/account';
import { c } from '@/theme/app';

SplashScreen.preventAutoHideAsync();

export default function Root() {
  const [loaded, error] = useFonts({
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_700Bold,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
    SairaCondensed_400Regular,
    SairaCondensed_500Medium,
  });
  const ready = loaded || !!error;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.bg.primary }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <AccountProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg.primary }, animation: 'ios_from_right' }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="picture/[id]" options={{ animation: 'fade' }} />
          </Stack>
        </AccountProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
