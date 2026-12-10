import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/shared/ui/Screen';
import { Button, Card } from '@/shared/ui/primitives';
import { font, theme } from '@/shared/theme';

export function PrivacyPage() {
  return (
    <Screen>
      <Button
        label="Назад"
        tone="ghost"
        icon="chevron-left"
        onPress={() => router.back()}
      />
      <Card style={styles.card}>
        <Text style={styles.title}>Політика конфіденційності</Text>
        <Text style={styles.body}>
          Обрана група зберігається на цьому пристрої, тож графік відкривається
          без облікового запису.
        </Text>
        <Text style={styles.body}>
          Якщо ви входите через Google, сервер зберігає обліковий запис, групу,
          налаштування сповіщень і токен пристрою. Це потрібно лише для
          нагадувань про відключення. Вихід відкликає поточну сесію і деактивує
          токен цього пристрою.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  title: {
    fontFamily: font.extra,
    fontSize: 28,
    color: theme.ink,
  },
  body: {
    fontFamily: font.regular,
    fontSize: 16,
    lineHeight: 24,
    color: theme.ink,
  },
});
