import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { toApiError } from '@/shared/api';
import { GoogleIcon } from '@/shared/ui/google-icon';
import { LightbulbMark } from '@/shared/ui/lightbulb-mark';
import { font, theme } from '@/shared/theme';

import { getGoogleClientId } from '@/entities/user';

import { useAuth } from '../model/auth-store';

WebBrowser.maybeCompleteAuthSession();

export function SignInScreen() {
  return (
    <WelcomeShell>
      <Text style={styles.cardTitle}>Вітаємо</Text>
      <Text style={styles.cardBody}>
        Увійдіть через Google, щоб відкрити графік своєї групи і отримувати
        сповіщення про відключення.
      </Text>
      <GoogleSignIn />
    </WelcomeShell>
  );
}

function WelcomeShell({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.hero}>
        <View style={styles.glow}>
          <LightbulbMark size={96} />
        </View>
        <Text style={styles.title}>Світло</Text>
        <Text style={styles.subtitle}>Графік відключень та сповіщення</Text>
      </View>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function GoogleSignIn() {
  const [clientId, setClientId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getGoogleClientId()
      .then((id) => {
        if (active) {
          setClientId(id);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setLoadError(toApiError(reason).message);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (loadError) {
    return <Text style={styles.error}>{loadError}</Text>;
  }

  if (!clientId) {
    return <ActivityIndicator color={theme.yellowDeep} />;
  }

  return <GoogleSignInButton clientId={clientId} />;
}

function GoogleSignInButton({ clientId }: { clientId: string }) {
  const signIn = useAuth((state) => state.signIn);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const sentToken = useRef<string | null>(null);
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId,
    webClientId: clientId,
    selectAccount: true,
    language: 'uk',
  });

  const googleError =
    response?.type === 'error' ? 'Не вдалося увійти через Google' : null;

  useEffect(() => {
    if (response?.type !== 'success') {
      return;
    }

    const idToken =
      response.params.id_token || response.authentication?.idToken;

    if (!idToken || sentToken.current === idToken) {
      return;
    }

    sentToken.current = idToken;
    setPending(true);
    setError(null);
    signIn(idToken)
      .catch((reason: unknown) => {
        sentToken.current = null;
        setError(toApiError(reason).message);
      })
      .finally(() => setPending(false));
  }, [response, signIn]);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        disabled={!request || pending}
        onPress={() => {
          void promptAsync();
        }}
        style={({ pressed }) => [
          styles.google,
          (!request || pending) && styles.googleDisabled,
          pressed && styles.pressed,
        ]}
      >
        {pending ? <ActivityIndicator color={theme.ink} /> : <GoogleIcon />}
        <Text style={styles.googleLabel}>
          {pending ? 'Входимо…' : 'Увійти через Google'}
        </Text>
      </Pressable>
      {googleError || error ? (
        <Text style={styles.error}>{googleError ?? error}</Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: '#FFE9A4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    fontFamily: font.extra,
    fontSize: 40,
    color: theme.ink,
  },
  subtitle: {
    fontFamily: font.regular,
    fontSize: 16,
    color: theme.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  card: {
    backgroundColor: theme.card,
    borderRadius: 28,
    padding: 20,
    gap: 12,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 3,
  },
  cardTitle: {
    fontFamily: font.extra,
    fontSize: 24,
    color: theme.ink,
  },
  cardBody: {
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 22,
    color: theme.muted,
  },
  google: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7D7B0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
  },
  googleDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.8,
  },
  googleLabel: {
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
  },
  error: {
    fontFamily: font.semibold,
    color: theme.red,
    fontSize: 13,
    lineHeight: 18,
  },
});
