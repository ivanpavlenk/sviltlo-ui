import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';

import { getNotificationSettings } from '@/entities/subscription';
import { useAuth } from '@/features/auth/model/auth-store';
import { useQueue } from '../model/queue-store';
import { isQueue } from '../model/queues';
import { queryKeys } from '@/shared/lib/query/query-client';

export function UserQueueSync() {
  const user = useAuth((state) => state.user);
  const setQueue = useQueue((state) => state.setQueue);
  const syncedFor = useRef<string | null>(null);

  const settings = useQuery({
    queryKey: queryKeys.settings,
    queryFn: getNotificationSettings,
    enabled: Boolean(user),
  });

  useEffect(() => {
    if (!user) {
      syncedFor.current = null;
      return;
    }

    if (!settings.isSuccess || syncedFor.current === user.id) {
      return;
    }

    syncedFor.current = user.id;

    if (settings.data && isQueue(settings.data.queue)) {
      setQueue(settings.data.queue);
    }
  }, [setQueue, settings.data, settings.isSuccess, user]);

  return null;
}
