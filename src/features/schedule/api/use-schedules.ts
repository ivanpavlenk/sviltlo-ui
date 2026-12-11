import { useQuery } from '@tanstack/react-query';
import { getQueueSchedule, getSchedules } from '@/entities/schedule';
import { queryKeys } from '@/shared/lib/query/query-client';

export function useScheduleRange(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.schedules(from, to),
    queryFn: () => getSchedules(from, to),
  });
}

export function useDaySchedule(queue: string, date: string) {
  return useQuery({
    queryKey: queryKeys.day(queue, date),
    queryFn: () => getQueueSchedule(queue, date),
  });
}
