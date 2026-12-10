import { type ReactNode, useEffect, useState } from 'react';
import { View } from 'react-native';

import { useAuth } from '@/features/auth/model/auth-store';

import { BootScreen } from './BootScreen';
import { SignInScreen } from './SignInScreen';

const MIN_BOOT_MS = 700;

export function AuthGate({ children }: { children: ReactNode }) {
  const { ready, user, error, retry } = useAuth();
  const [bootFinished, setBootFinished] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setBootFinished(true), MIN_BOOT_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!ready || !bootFinished) {
    return <BootScreen />;
  }

  if (error) {
    return <BootScreen message={error} onRetry={retry} />;
  }

  if (!user) {
    return <SignInScreen />;
  }

  return <View style={{ flex: 1 }}>{children}</View>;
}
