import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/shared/ui/Screen';
import { Button, Card } from '@/shared/ui/primitives';
import { font, theme } from '@/shared/theme';

export function AboutPage() {
  return (
    <Screen>
      <Button
        label="Назад"
        tone="ghost"
        icon="chevron-left"
        onPress={() => router.back()}
      />
      <Card style={styles.card}>
        <Text style={styles.title}>Про застосунок</Text>
        <Text style={styles.body}>
          Світло показує графік відключень електроенергії в Одесі. Дані
          читаються з ДТЕК через svitlo-odesa-api. Оберіть свою групу від 1.1 до
          6.2 і дивіться, коли світло є, а коли його планують вимкнути.
        </Text>
        <Text style={styles.body}>
          Сповіщення про відключення і про зміну графіка надсилаються, якщо ви
          увійшли через Google і зберегли налаштування.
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
