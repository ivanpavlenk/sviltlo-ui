import type { OutageInterval, Schedule } from '@/entities/schedule';
import {
  daysBetween,
  formatClock,
  formatDuration,
  toMinutes,
  type KyivClock,
} from '@/shared/lib/time/time-formatter';

export type PowerState = 'on' | 'off' | 'partial' | 'unknown';

export type Slot = {
  start: string;
  end: string;
  state: PowerState;
};

export type LiveStatus = {
  state: Exclude<PowerState, 'partial'>;
  title: string;
  hint: string;
  countdown: string | null;
};

export type UpcomingOutage = {
  id: string;
  date: string;
  start: string;
  minutesUntil: number;
  soon: boolean;
};

const SLOT_MINUTES = 120;

export function schedulesForQueue(
  schedules: Schedule[],
  queue: string,
): Schedule[] {
  return schedules
    .filter((item) => item.queue === queue)
    .sort((left, right) => left.date.localeCompare(right.date));
}

export function buildSlots(outages: OutageInterval[] | null): Slot[] {
  const slots: Slot[] = [];

  for (let start = 0; start < 24 * 60; start += SLOT_MINUTES) {
    const end = Math.min(start + SLOT_MINUTES, 24 * 60);
    slots.push({
      start: formatClock(start),
      end: formatClock(end),
      state: slotState(outages, start, end),
    });
  }

  return slots;
}

export function describeStatus(
  schedules: Schedule[],
  clock: KyivClock,
): LiveStatus {
  const today = schedules.find((item) => item.date === clock.date);

  if (!today || today.outages === null) {
    return {
      state: 'unknown',
      title: 'Графік ще не опубліковано',
      hint: 'Щойно дані з’являться, статус оновиться тут',
      countdown: null,
    };
  }

  const current = today.outages.find((item) => {
    const start = toMinutes(item.start);
    const end = toMinutes(item.end);
    return clock.minutes >= start && clock.minutes < end;
  });

  if (current) {
    return {
      state: 'off',
      title: 'Зараз світла немає',
      hint: 'До вмикання',
      countdown: formatDuration(toMinutes(current.end) - clock.minutes),
    };
  }

  const next = nextOutage(schedules, clock);

  if (!next) {
    return {
      state: 'on',
      title: 'Зараз світло є',
      hint: 'У найближчі дні відключень не видно',
      countdown: null,
    };
  }

  return {
    state: 'on',
    title: 'Зараз світло є',
    hint: 'До можливого відключення',
    countdown: formatDuration(next.minutesUntil),
  };
}

export function upcomingOutages(
  schedules: Schedule[],
  clock: KyivClock,
): UpcomingOutage[] {
  const upcoming: UpcomingOutage[] = [];

  for (const schedule of schedules) {
    if (!schedule.outages || schedule.date < clock.date) {
      continue;
    }

    for (const outage of schedule.outages) {
      const start = toMinutes(outage.start);

      if (schedule.date === clock.date && start <= clock.minutes) {
        continue;
      }

      const minutesUntil =
        daysBetween(clock.date, schedule.date) * 24 * 60 +
        start -
        clock.minutes;

      upcoming.push({
        id: `${schedule.date}-${outage.start}`,
        date: schedule.date,
        start: outage.start,
        minutesUntil,
        soon: minutesUntil <= 120,
      });
    }
  }

  return upcoming.sort(
    (left, right) =>
      left.date.localeCompare(right.date) ||
      left.start.localeCompare(right.start),
  );
}

export function slotLabel(state: PowerState): string {
  if (state === 'on') return 'Є світло';
  if (state === 'off') return 'Немає світла';
  if (state === 'partial') return 'Частково';
  return 'Очікуємо графік';
}

function slotState(
  outages: OutageInterval[] | null,
  start: number,
  end: number,
): PowerState {
  if (outages === null) {
    return 'unknown';
  }

  let covered = 0;

  for (const outage of outages) {
    const overlapStart = Math.max(start, toMinutes(outage.start));
    const overlapEnd = Math.min(end, toMinutes(outage.end));

    if (overlapEnd > overlapStart) {
      covered += overlapEnd - overlapStart;
    }
  }

  if (covered <= 0) {
    return 'on';
  }

  if (covered >= end - start) {
    return 'off';
  }

  return 'partial';
}

function nextOutage(
  schedules: Schedule[],
  clock: KyivClock,
): UpcomingOutage | null {
  return upcomingOutages(schedules, clock)[0] ?? null;
}
