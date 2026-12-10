export const queryKeys = {
  schedules: (from: string, to: string) => ['schedules', from, to] as const,
  day: (queue: string, date: string) => ['schedules', queue, date] as const,
  settings: ['notifications', 'settings'] as const,
};
