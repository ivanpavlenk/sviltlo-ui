import { GetScheduleResponseItem } from './generated/schemas';
import { ApiContractError, readResponse } from './read-response';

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

  it('keeps parse issues on the contract error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() =>
      readResponse(GetScheduleResponseItem, {}, 'GET /schedules/{queue}'),
    ).toThrow(ApiContractError);

    try {
      readResponse(GetScheduleResponseItem, {}, 'GET /schedules/{queue}');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiContractError);
      expect((error as ApiContractError).issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ path: expect.any(Array) }),
        ]),
      );
    }

    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
