import { type ReactNode } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toApiError } from '@/shared/api';
import { font, theme } from '@/shared/theme';

import { Button, Card } from './primitives';

export function Screen({
  children,
  refreshing = false,
  onRefresh,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top, 16) + 8, paddingBottom: 28 },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.yellowDeep}
            colors={[theme.yellowDeep]}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export function QueryView({
  isPending,
  error,
  hasData,
  onRetry,
  children,
}: {
  isPending: boolean;
  error: unknown;
  hasData: boolean;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (hasData) {
    return children;
  }

  if (isPending) {
    return (
      <View style={styles.pending}>
        <ActivityIndicator color={theme.yellowDeep} />
      </View>
    );
  }

  if (error) {
    return (
      <Card>
        <Text style={styles.errorTitle}>Не вдалося завантажити</Text>
        <Text style={styles.errorBody}>{toApiError(error).message}</Text>
        <Button label="Спробувати знову" onPress={onRetry} />
      </Card>
    );
  }

  return children;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  content: {
    paddingHorizontal: 20,
    gap: 14,
  },
  pending: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    fontFamily: font.bold,
    fontSize: 18,
    color: theme.ink,
    marginBottom: 6,
  },
  errorBody: {
    fontFamily: font.regular,
    fontSize: 15,
    color: theme.muted,
    marginBottom: 14,
  },
});
