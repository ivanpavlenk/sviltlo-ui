import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
  },
});

export const queryKeys = {
  schedules: (from: string, to: string) => ['schedules', from, to] as const,
  day: (queue: string, date: string) => ['schedules', queue, date] as const,
  settings: ['notifications', 'settings'] as const,
};
