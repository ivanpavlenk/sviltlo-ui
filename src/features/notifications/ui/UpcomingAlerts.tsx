import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/shared/ui/primitives';
import {
  formatDayLabel,
  formatDuration,
} from '@/shared/lib/time/time-formatter';
import { font, theme } from '@/shared/theme';

type AlertCard = {
  id: string;
  date: string;
  start: string;
  minutesUntil: number;
  soon: boolean;
};

export function UpcomingAlerts({
  alerts,
  queue,
  today,
}: {
  alerts: AlertCard[];
  queue: string;
  today: string;
}) {
  if (alerts.length === 0) {
    return (
      <Card>
        <Text style={styles.title}>Відключень попереду немає</Text>
        <Text style={styles.body}>
          Коли для групи {queue} з’явиться графік, нагадування будуть тут.
        </Text>
      </Card>
    );
  }

  return (
    <View style={styles.list}>
      {alerts.slice(0, 8).map((alert) => (
        <Card key={alert.id} style={alert.soon ? styles.soon : undefined}>
          <Text style={styles.kicker}>
            {alert.soon ? 'Скоро відключення' : 'Заплановане відключення'}
          </Text>
          <Text style={styles.title}>
            У вашій групі {queue} відключення заплановано на {alert.start}
          </Text>
          <Text style={styles.body}>
            {formatDayLabel(alert.date, today)} · через{' '}
            {formatDuration(alert.minutesUntil)}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  soon: {
    borderWidth: 2,
    borderColor: theme.yellowDeep,
  },
  kicker: {
    fontFamily: font.bold,
    color: theme.orange,
    fontSize: 13,
    marginBottom: 6,
  },
  title: {
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
    lineHeight: 22,
  },
  body: {
    fontFamily: font.regular,
    color: theme.muted,
    fontSize: 14,
    marginTop: 6,
    lineHeight: 20,
  },
});
