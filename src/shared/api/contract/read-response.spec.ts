import { GetScheduleResponseItem } from './generated/schemas';

describe('GetScheduleResponseItem', () => {
  const schedule = {
    queue: '1.1',
    date: '2026-12-10',
    outages: [{ start: '12:00', end: '13:00' }],
    status: 'ScheduleApplies',
    sourceUpdatedAt: '2026-12-10T00:00:00.000Z',
  };

  it('accepts a field the current client does not use yet', () => {
    const parsed = GetScheduleResponseItem.safeParse({
      ...schedule,
      publishedBy: 'odesa',
    });

    expect(parsed.success).toBe(true);

    if (parsed.success) {
      expect(parsed.data).toMatchObject(schedule);
      expect(parsed.data).not.toHaveProperty('publishedBy');
    }
  });
});
