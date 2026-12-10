import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LightbulbMark } from '@/shared/ui/lightbulb-mark';
import { font, theme } from '@/shared/theme';

export function BootScreen({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.glow}>
        <LightbulbMark size={96} />
      </View>
      <Text style={styles.title}>Світло</Text>
      <Text style={styles.subtitle}>Графік відключень та сповіщення</Text>
      {message ? (
        <>
          <Text style={styles.error}>{message}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={styles.retry}
          >
            <Text style={styles.retryLabel}>Спробувати знову</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator color={theme.yellowDeep} style={styles.spinner} />
          <Text style={styles.status}>Перевіряємо вхід</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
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
  spinner: {
    marginTop: 36,
  },
  status: {
    fontFamily: font.semibold,
    fontSize: 14,
    color: theme.muted,
    marginTop: 12,
  },
  error: {
    fontFamily: font.semibold,
    fontSize: 15,
    color: theme.ink,
    textAlign: 'center',
    marginTop: 28,
  },
  retry: {
    marginTop: 16,
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: theme.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryLabel: {
    fontFamily: font.bold,
    fontSize: 15,
    color: theme.ink,
  },
});
