import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { QueryView, Screen } from '@/shared/ui/Screen';
import { Icon } from '@/shared/ui/primitives';
import { QueueSelect } from '@/features/queue/ui/QueueSelect';
import { useQueue } from '@/features/queue/model/queue-store';
import { CurrentStatusCard } from '@/features/schedule/ui/CurrentStatusCard';
import { DayProgress } from '@/features/schedule/ui/DayProgress';
import { useScheduleRange } from '@/features/schedule/api/use-schedules';
import {
  describeStatus,
  schedulesForQueue,
} from '@/features/schedule/lib/power';
import { addDays, formatDayLabel } from '@/shared/lib/time/time-formatter';
import { useKyivClock } from '@/shared/lib/time/use-kyiv-clock';
import { font, theme } from '@/shared/theme';

import { HomeHeader } from './HomeHeader';

export function HomePage() {
  const queue = useQueue((state) => state.queue);
  const ready = useQueue((state) => state.ready);
  const clock = useKyivClock();
  const from = clock.date;
  const to = addDays(clock.date, 6);
  const schedules = useScheduleRange(from, to);
  const mine = useMemo(
    () => schedulesForQueue(schedules.data ?? [], queue),
    [queue, schedules.data],
  );
  const today = mine.find((item) => item.date === clock.date) ?? null;

  return (
    <Screen
      refreshing={schedules.isRefetching}
      onRefresh={() => void schedules.refetch()}
    >
      <HomeHeader onBell={() => router.push('/notifications')} />
      <View>
        <Text style={styles.hello}>Вітаємо!</Text>
        <Text style={styles.lead}>Ваш графік відключень</Text>
      </View>
      <QueueSelect label="Ваша група" />
      <QueryView
        isPending={!ready || schedules.isPending}
        error={schedules.error}
        hasData={ready && Boolean(schedules.data)}
        onRetry={() => void schedules.refetch()}
      >
        <CurrentStatusCard status={describeStatus(mine, clock)} />
        <Text style={styles.day}>{formatDayLabel(clock.date, clock.date)}</Text>
        <DayProgress schedule={today} clock={clock} />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/schedule')}
          style={({ pressed }) => [styles.full, pressed && styles.pressed]}
        >
          <Icon name="calendar" />
          <Text style={styles.fullLabel}>Повний графік</Text>
          <Icon name="chevron-right" color={theme.muted} />
        </Pressable>
      </QueryView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hello: {
    fontFamily: font.extra,
    fontSize: 28,
    color: theme.ink,
  },
  lead: {
    fontFamily: font.regular,
    fontSize: 16,
    color: theme.muted,
    marginTop: 2,
  },
  day: {
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
  },
  full: {
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: theme.card,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fullLabel: {
    flex: 1,
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
  },
  pressed: {
    opacity: 0.75,
  },
});
