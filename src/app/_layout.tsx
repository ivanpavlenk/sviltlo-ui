import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/nunito';

import { initializeAuth } from '@/features/auth/model/auth-store';
import { AuthGate } from '@/features/auth/ui/AuthGate';
import { initializeQueue } from '@/features/queue/model/queue-store';
import { UserQueueSync } from '@/features/queue/ui/UserQueueSync';
import { queryClient } from '@/shared/lib/query/query-client';
import { theme } from '@/shared/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
  const ready = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <View style={styles.outer}>
      <View style={styles.inner}>
        <AppShell />
      </View>
    </View>
  );
}

function AppShell() {
  useEffect(() => {
    void initializeQueue().then(initializeAuth);
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <UserQueueSync />
        <StatusBar style="dark" />
        <AuthGate>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.bg },
            }}
          />
        </AuthGate>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = {
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#F3E2A8' : theme.bg,
    alignItems: 'center' as const,
  },
  inner: {
    flex: 1,
    width: '100%' as const,
    maxWidth: Platform.OS === 'web' ? 440 : undefined,
    backgroundColor: theme.bg,
  },
};
