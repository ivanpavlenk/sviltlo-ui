export const QUEUES = [
  '1.1',
  '1.2',
  '2.1',
  '2.2',
  '3.1',
  '3.2',
  '4.1',
  '4.2',
  '5.1',
  '5.2',
  '6.1',
  '6.2',
] as const;

export type QueueId = (typeof QUEUES)[number];

export function isQueue(value: string): value is QueueId {
  return (QUEUES as readonly string[]).includes(value);
}
