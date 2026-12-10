import { getSvitloOdesaAPI } from '@/shared/api/contract/generated/client';
import {
  GetScheduleResponse,
  GetSchedulesResponse,
} from '@/shared/api/contract/generated/schemas';
import { readResponse } from '@/shared/api/contract/read-response';

import type { Schedule } from '../model/schedule';

const api = getSvitloOdesaAPI();

export async function getSchedules(
  from: string,
  to: string,
): Promise<Schedule[]> {
  const payload = await api.getSchedules({ from, to });

  return readResponse(GetSchedulesResponse, payload, 'GET /schedules');
}

export async function getQueueSchedule(
  queue: string,
  date: string,
): Promise<Schedule | null> {
  const payload = await api.getSchedule(queue, { date });
  const days = readResponse(
    GetScheduleResponse,
    payload,
    'GET /schedules/{queue}',
  );

  return days[0] ?? null;
}
