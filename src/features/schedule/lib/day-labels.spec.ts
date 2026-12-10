import { dayShare, intervalShare, layoutDayLabels } from './day-labels';

describe('dayShare', () => {
  it('clamps a position to the day', () => {
    expect(dayShare(-10)).toBe(0);
    expect(dayShare(12 * 60)).toBe(0.5);
    expect(dayShare(24 * 60 + 30)).toBe(1);
  });
});

describe('intervalShare', () => {
  it('returns the interval as a percentage of the day', () => {
    expect(intervalShare('06:00', '12:00')).toEqual({
      left: '25%',
      width: '25%',
    });
  });

  it('returns null when the interval does not move forward', () => {
    expect(intervalShare('12:00', '12:00')).toBeNull();
    expect(intervalShare('12:00', '11:00')).toBeNull();
  });
});

describe('layoutDayLabels', () => {
  it('returns nothing when there is no width', () => {
    expect(layoutDayLabels([{ start: '08:00', end: '10:00' }], 0)).toEqual([]);
  });

  it('skips an interval that ends before it starts', () => {
    expect(layoutDayLabels([{ start: '10:00', end: '09:00' }], 1440)).toEqual(
      [],
    );
  });

  it('places the start and end when the interval is wide enough', () => {
    expect(layoutDayLabels([{ start: '08:00', end: '20:00' }], 1440)).toEqual([
      { key: '08:00-start', text: '08:00', left: 462, width: 36 },
      { key: '20:00-end-08:00', text: '20:00', left: 1182, width: 36 },
    ]);
  });

  it('uses one range label when the interval is narrower than the text', () => {
    expect(layoutDayLabels([{ start: '08:00', end: '08:10' }], 1440)).toEqual([
      { key: '08:00-08:10', text: '08:00–08:10', left: 445.5, width: 79 },
    ]);
  });

  it('pushes a later label so the texts do not overlap', () => {
    const labels = layoutDayLabels(
      [
        { start: '00:00', end: '02:00' },
        { start: '02:00', end: '04:00' },
      ],
      400,
    );

    expect(labels.map((label) => label.text)).toEqual([
      '00:00–02:00',
      '02:00–04:00',
    ]);
    expect(labels.map((label) => label.left)).toEqual([0, 87]);
  });
});
