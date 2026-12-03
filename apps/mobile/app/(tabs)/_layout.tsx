import { Tabs } from 'expo-router';
import { TabBar } from '@/components/TabBar';

// The Timeline is the way in: the app opens on it (`index`), in the middle of the bar.
export const unstable_settings = { initialRouteName: 'index' };

export default function TabsLayout() {
  return (
    <Tabs initialRouteName="index" screenOptions={{ headerShown: false }} tabBar={(p) => <TabBar {...p} />}>
      <Tabs.Screen name="exhibition" options={{ title: 'Exhibition' }} />
      <Tabs.Screen name="blog" options={{ title: 'Blog' }} />
      <Tabs.Screen name="index" options={{ title: 'Timeline' }} />
      <Tabs.Screen name="album" options={{ title: 'My album' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
