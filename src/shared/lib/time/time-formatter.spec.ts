import {
  addDays,
  daysBetween,
  formatClock,
  formatDayLabel,
  formatDuration,
  formatUpdatedAt,
  kyivClock,
  toMinutes,
} from './time-formatter';

describe('kyivClock', () => {
  it('reads the winter date and minutes in Kyiv', () => {
    expect(kyivClock(new Date('2026-12-10T12:34:00.000Z'))).toEqual({
      date: '2026-12-10',
      minutes: 14 * 60 + 34,
    });
  });

  it('moves past midnight when Kyiv is still on summer time', () => {
    expect(kyivClock(new Date('2026-07-10T21:30:00.000Z'))).toEqual({
      date: '2026-07-11',
      minutes: 30,
    });
  });

  it('treats Kyiv midnight as the start of the day', () => {
    expect(kyivClock(new Date('2026-12-10T22:00:00.000Z'))).toEqual({
      date: '2026-12-11',
      minutes: 0,
    });
  });
});

describe('addDays', () => {
  it('crosses a month and a year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('steps back from March onto a non-leap February', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('daysBetween', () => {
  it('counts calendar dates, including a month boundary', () => {
    expect(daysBetween('2026-12-10', '2026-12-10')).toBe(0);
    expect(daysBetween('2026-12-31', '2027-01-02')).toBe(2);
  });
});

describe('formatDayLabel', () => {
  const today = '2026-12-10';

  it('names today and tomorrow', () => {
    expect(formatDayLabel(today, today)).toBe('Сьогодні, 10 грудня');
    expect(formatDayLabel('2026-12-11', today)).toBe('Завтра, 11 грудня');
  });

  it('uses the weekday for any later date', () => {
    expect(formatDayLabel('2026-12-13', today)).toBe('Неділя, 13 грудня');
    expect(formatDayLabel('2026-12-18', today)).toBe("П'ятниця, 18 грудня");
    expect(formatDayLabel('2026-01-01', today)).toBe('Четвер, 1 січня');
  });
});

describe('toMinutes', () => {
  it('converts a clock time and the end of the day', () => {
    expect(toMinutes('00:15')).toBe(15);
    expect(toMinutes('24:00')).toBe(24 * 60);
  });
});

describe('formatClock', () => {
  it('pads hours and clamps the value to one day', () => {
    expect(formatClock(90)).toBe('01:30');
    expect(formatClock(-5)).toBe('00:00');
    expect(formatClock(24 * 60 + 10)).toBe('24:00');
  });
});

describe('formatDuration', () => {
  it('formats minutes, whole hours, and a mixed duration', () => {
    expect(formatDuration(0)).toBe('0 хв');
    expect(formatDuration(45)).toBe('45 хв');
    expect(formatDuration(120)).toBe('2 год');
    expect(formatDuration(90)).toBe('1 год 30 хв');
    expect(formatDuration(-10)).toBe('0 хв');
  });
});

describe('formatUpdatedAt', () => {
  it('returns null for an empty or invalid timestamp', () => {
    expect(formatUpdatedAt(null)).toBeNull();
    expect(formatUpdatedAt('not-a-date')).toBeNull();
  });

  it('shows the Kyiv time of the update', () => {
    expect(formatUpdatedAt('2026-12-10T12:34:00.000Z')).toBe(
      'Оновлено о 14:34',
    );
  });
});
