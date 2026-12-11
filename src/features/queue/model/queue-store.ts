import { create } from 'zustand';
import { readStorage, writeStorage } from '@/shared/lib/expo-storage/storage';
import { isQueue, type QueueId } from './queues';

const QUEUE_KEY = 'svitlo.queue';
type QueueState = {
  queue: QueueId;
  ready: boolean;
  setQueue: (queue: QueueId) => void;
};
let pendingWrite = Promise.resolve();
export const useQueue = create<QueueState>((set) => ({
  queue: '1.1',
  ready: false,
  setQueue: (queue) => {
    set({ queue });
    pendingWrite = pendingWrite
      .then(() => writeStorage(QUEUE_KEY, queue))
      .catch(console.warn);
  },
}));

export async function initializeQueue(): Promise<void> {
  if (useQueue.getState().ready) return;
  try {
    const storedQueue = await readStorage(QUEUE_KEY);
    if (storedQueue && isQueue(storedQueue))
      useQueue.setState({ queue: storedQueue });
  } catch (error) {
    console.warn('Unable to restore selected queue', error);
  } finally {
    useQueue.setState({ ready: true });
  }
}
