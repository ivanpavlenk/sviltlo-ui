import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/shared/ui/primitives';
import { deactivateStoredDevice } from '@/entities/device';
import { font, theme } from '@/shared/theme';

import { useAuth } from '../model/auth-store';

export function AccountCard() {
  const user = useAuth((state) => state.user);
  const signOut = useAuth((state) => state.signOut);
  const [pending, setPending] = useState(false);

  if (!user) {
    return null;
  }

  const initial = (user.name ?? user.email).slice(0, 1).toUpperCase();

  return (
    <Card style={styles.profile}>
      <View style={styles.avatar}>
        <Text style={styles.initial}>{initial}</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.name}>{user.name ?? 'Користувач'}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={pending}
        onPress={() => {
          setPending(true);
          deactivateStoredDevice()
            .catch(() => undefined)
            .then(() => signOut())
            .catch((error: unknown) => console.warn('Sign-out failed', error))
            .finally(() => setPending(false));
        }}
      >
        <Text style={styles.signOut}>{pending ? '…' : 'Вийти'}</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: theme.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontFamily: font.extra,
    fontSize: 18,
    color: theme.ink,
  },
  copy: {
    flex: 1,
  },
  name: {
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
  },
  email: {
    fontFamily: font.regular,
    fontSize: 13,
    color: theme.muted,
  },
  signOut: {
    fontFamily: font.bold,
    color: theme.ink,
    fontSize: 14,
  },
});
