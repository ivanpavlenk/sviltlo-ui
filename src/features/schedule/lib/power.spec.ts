import type { OutageInterval, Schedule } from '@/entities/schedule';

import {
  buildSlots,
  describeStatus,
  schedulesForQueue,
  slotLabel,
  upcomingOutages,
} from './power';

function schedule(
  date: string,
  outages: OutageInterval[] | null,
  queue = '1.1',
): Schedule {
  return {
    queue,
    date,
    outages,
    status: 'ready',
    sourceUpdatedAt: null,
  };
}

describe('schedulesForQueue', () => {
  it('keeps one queue and sorts it by date', () => {
    const result = schedulesForQueue(
      [
        schedule('2026-12-12', [], '1.1'),
        schedule('2026-12-10', [], '2.1'),
        schedule('2026-12-11', [], '1.1'),
      ],
      '1.1',
    );

    expect(result.map((item) => item.date)).toEqual([
      '2026-12-11',
      '2026-12-12',
    ]);
  });
});

describe('buildSlots', () => {
  it('marks the whole day unknown when the schedule is unpublished', () => {
    const slots = buildSlots(null);

    expect(slots).toHaveLength(12);
    expect(slots.every((slot) => slot.state === 'unknown')).toBe(true);
    expect(slots[0]).toMatchObject({ start: '00:00', end: '02:00' });
    expect(slots.at(-1)).toMatchObject({ start: '22:00', end: '24:00' });
  });

  it('marks a two-hour block off only when the outage covers it', () => {
    const slots = buildSlots([{ start: '02:00', end: '04:00' }]);

    expect(slots.map((slot) => slot.state)).toEqual([
      'on',
      'off',
      'on',
      'on',
      'on',
      'on',
      'on',
      'on',
      'on',
      'on',
      'on',
      'on',
    ]);
  });

  it('marks a block partial when the outage covers only part of it', () => {
    const slots = buildSlots([{ start: '01:00', end: '03:00' }]);

    expect(slots[0].state).toBe('partial');
    expect(slots[1].state).toBe('partial');
    expect(slots[2].state).toBe('on');
  });

  it('keeps a fully covered block off when outages overlap', () => {
    const slots = buildSlots([
      { start: '00:00', end: '02:00' },
      { start: '00:30', end: '01:30' },
    ]);

    expect(slots[0].state).toBe('off');
  });
});

describe('slotLabel', () => {
  it('names every power state', () => {
    expect(slotLabel('on')).toBe('Є світло');
    expect(slotLabel('off')).toBe('Немає світла');
    expect(slotLabel('partial')).toBe('Частково');
    expect(slotLabel('unknown')).toBe('Очікуємо графік');
  });
});

describe('describeStatus', () => {
  const clock = { date: '2026-12-10', minutes: 10 * 60 };

  it('waits when today has not been published', () => {
    expect(describeStatus([schedule('2026-12-10', null)], clock)).toEqual({
      state: 'unknown',
      title: 'Графік ще не опубліковано',
      hint: 'Щойно дані з’являться, статус оновиться тут',
      countdown: null,
    });
  });

  it('counts down until the current outage ends', () => {
    expect(
      describeStatus(
        [schedule('2026-12-10', [{ start: '10:00', end: '12:00' }])],
        clock,
      ),
    ).toEqual({
      state: 'off',
      title: 'Зараз світла немає',
      hint: 'До вмикання',
      countdown: '2 год',
    });
  });

  it('treats the outage end as power already being back', () => {
    expect(
      describeStatus(
        [schedule('2026-12-10', [{ start: '08:00', end: '10:00' }])],
        clock,
      ),
    ).toMatchObject({
      state: 'on',
      countdown: null,
    });
  });

  it('counts down to the next outage and prefers today over tomorrow', () => {
    expect(
      describeStatus(
        [
          schedule('2026-12-10', [{ start: '18:00', end: '20:00' }]),
          schedule('2026-12-11', [{ start: '01:00', end: '02:00' }]),
        ],
        clock,
      ),
    ).toEqual({
      state: 'on',
      title: 'Зараз світло є',
      hint: 'До можливого відключення',
      countdown: '8 год',
    });
  });
});

describe('upcomingOutages', () => {
  const clock = { date: '2026-12-10', minutes: 22 * 60 };

  it('skips past intervals and marks an outage within two hours as soon', () => {
    expect(
      upcomingOutages(
        [
          schedule('2026-12-09', [{ start: '12:00', end: '14:00' }]),
          schedule('2026-12-10', [
            { start: '21:00', end: '22:00' },
            { start: '23:00', end: '24:00' },
          ]),
          schedule('2026-12-11', [{ start: '08:00', end: '10:00' }]),
          schedule('2026-12-12', null),
        ],
        clock,
      ),
    ).toEqual([
      {
        id: '2026-12-10-23:00',
        date: '2026-12-10',
        start: '23:00',
        minutesUntil: 60,
        soon: true,
      },
      {
        id: '2026-12-11-08:00',
        date: '2026-12-11',
        start: '08:00',
        minutesUntil: 10 * 60,
        soon: false,
      },
    ]);
  });
});
