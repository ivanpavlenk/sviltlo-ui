import { useMemo } from 'react';

import { QueryView, Screen } from '@/shared/ui/Screen';
import { useQueue } from '@/features/queue/model/queue-store';
import { UpcomingAlerts } from '@/features/notifications/ui/UpcomingAlerts';
import { useScheduleRange } from '@/features/schedule/api/use-schedules';
import {
  schedulesForQueue,
  upcomingOutages,
} from '@/features/schedule/lib/power';
import { ScreenTitle } from '@/shared/ui/screen-title';
import { addDays } from '@/shared/lib/time/time-formatter';
import { useKyivClock } from '@/shared/lib/time/use-kyiv-clock';

export function NotificationsPage() {
  const queue = useQueue((state) => state.queue);
  const ready = useQueue((state) => state.ready);
  const clock = useKyivClock();
  const schedules = useScheduleRange(clock.date, addDays(clock.date, 6));
  const alerts = useMemo(
    () =>
      upcomingOutages(schedulesForQueue(schedules.data ?? [], queue), clock),
    [clock, queue, schedules.data],
  );

  return (
    <Screen
      refreshing={schedules.isRefetching}
      onRefresh={() => void schedules.refetch()}
    >
      <ScreenTitle
        title="Сповіщення"
        subtitle={`Найближчі відключення групи ${queue}`}
      />
      <QueryView
        isPending={!ready || schedules.isPending}
        error={schedules.error}
        hasData={ready && Boolean(schedules.data)}
        onRetry={() => void schedules.refetch()}
      >
        <UpcomingAlerts alerts={alerts} queue={queue} today={clock.date} />
      </QueryView>
    </Screen>
  );
}
