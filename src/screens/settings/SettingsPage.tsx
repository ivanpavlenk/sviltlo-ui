import { Pressable, StyleSheet, Text } from 'react-native';
import { Link } from 'expo-router';
import { Screen } from '@/shared/ui/Screen';
import { Card, Icon } from '@/shared/ui/primitives';
import { AccountCard } from '@/features/auth/ui/AccountCard';
import { NotificationSettingsForm } from '@/features/notifications/ui/NotificationSettingsForm';
import { QueueSelect } from '@/features/queue/ui/QueueSelect';
import { ScreenTitle } from '@/shared/ui/screen-title';
import { font, theme } from '@/shared/theme';

export function SettingsPage() {
  return (
    <Screen>
      <ScreenTitle title="Налаштування" />
      <AccountCard />
      <QueueSelect label="Моя група" hint="Група в черзі ДТЕК" />
      <NotificationSettingsForm />
      <Card style={styles.links}>
        <Text style={styles.heading}>Про застосунок</Text>
        <Link href="/about" asChild>
          <Pressable accessibilityRole="button" style={styles.row}>
            <Text style={styles.label}>Про застосунок</Text>
            <Icon name="chevron-right" color={theme.muted} />
          </Pressable>
        </Link>
        <Link href="/privacy" asChild>
          <Pressable accessibilityRole="button" style={styles.row}>
            <Text style={styles.label}>Політика конфіденційності</Text>
            <Icon name="chevron-right" color={theme.muted} />
          </Pressable>
        </Link>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  links: {
    gap: 4,
  },
  heading: {
    fontFamily: font.extra,
    fontSize: 18,
    color: theme.ink,
    marginBottom: 6,
  },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: font.semibold,
    fontSize: 16,
    color: theme.ink,
  },
});
