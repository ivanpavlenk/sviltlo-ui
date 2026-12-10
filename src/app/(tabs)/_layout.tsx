import { Tabs } from 'expo-router';

import { theme } from '@/shared/theme';
import { AppTabBar } from '@/widgets/AppTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Головна' }} />
      <Tabs.Screen name="schedule" options={{ title: 'Графік' }} />
      <Tabs.Screen name="notifications" options={{ title: 'Сповіщення' }} />
      <Tabs.Screen name="settings" options={{ title: 'Налаштування' }} />
    </Tabs>
  );
}
