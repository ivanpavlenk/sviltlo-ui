import { useState } from 'react';

import { useQueue } from '@/features/queue/model/queue-store';
import { useDaySchedule } from '@/features/schedule/api/use-schedules';
import { DateStepper } from '@/features/schedule/ui/DateStepper';
import { DayScheduleList } from '@/features/schedule/ui/DaySchedule';
import {
  addDays,
  formatDayLabel,
  formatUpdatedAt,
} from '@/shared/lib/time/time-formatter';
import { useKyivClock } from '@/shared/lib/time/use-kyiv-clock';
import { QueryView, Screen } from '@/shared/ui/Screen';
import { SegmentTabs } from '@/shared/ui/segment-tabs';
import { ScreenTitle } from '@/shared/ui/screen-title';

type Period = 'today' | 'tomorrow';

const PERIODS: readonly { id: Period; label: string }[] = [
  { id: 'today', label: 'Сьогодні' },
  { id: 'tomorrow', label: 'Завтра' },
];

export function SchedulePage() {
  const queue = useQueue((state) => state.queue);
  const ready = useQueue((state) => state.ready);
  const clock = useKyivClock();
  const [period, setPeriod] = useState<Period>('today');
  const day = period === 'today' ? clock.date : addDays(clock.date, 1);
  const dayQuery = useDaySchedule(queue, day);

  return (
    <Screen
      refreshing={dayQuery.isRefetching}
      onRefresh={() => void dayQuery.refetch()}
    >
      <ScreenTitle title="Графік" subtitle={`Група ${queue}`} />
      <SegmentTabs value={period} options={PERIODS} onChange={setPeriod} />
      <DateStepper
        label={formatDayLabel(day, clock.date)}
        caption={formatUpdatedAt(dayQuery.data?.sourceUpdatedAt ?? null)}
        canGoBack={period === 'tomorrow'}
        canGoForward={period === 'today'}
        onPrevious={() => setPeriod('today')}
        onNext={() => setPeriod('tomorrow')}
      />
      <QueryView
        isPending={!ready || dayQuery.isPending}
        error={dayQuery.error}
        hasData={ready && dayQuery.isSuccess}
        onRetry={() => void dayQuery.refetch()}
      >
        <DayScheduleList schedule={dayQuery.data ?? null} />
      </QueryView>
    </Screen>
  );
}
