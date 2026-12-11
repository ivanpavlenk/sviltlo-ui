import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/model/auth-store';
import { useQueue } from '@/features/queue/model/queue-store';
import { deactivateStoredDevice, registerPushDevice } from '@/entities/device';
import { toApiError } from '@/shared/api';
import { readStorage, writeStorage } from '@/shared/lib/expo-storage/storage';
import {
  getNotificationSettings,
  saveNotificationSettings,
} from '@/entities/subscription';

import {
  DEFAULT_ALERTS,
  fromSettings,
  toSettings,
  type AlertPreferences,
} from './preferences';
import { queryKeys } from '@/shared/lib/query/query-client';

const ALERTS_KEY = 'svitlo.alerts';

export function useNotificationPreferences() {
  const { user, ready } = useAuth();
  const { queue } = useQueue();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<AlertPreferences | null>(null);
  const [localPreferences, setLocalPreferences] = useState(DEFAULT_ALERTS);
  const [message, setMessage] = useState<string | null>(null);
  const settings = useQuery({
    queryKey: queryKeys.settings,
    queryFn: getNotificationSettings,
    enabled: Boolean(user),
  });
  const preferences =
    draft ??
    (user && settings.isSuccess
      ? fromSettings(settings.data)
      : localPreferences);

  function setPreferences(
    update: (current: AlertPreferences) => AlertPreferences,
  ) {
    setDraft((current) => update(current ?? preferences));
  }

  const save = useMutation({
    mutationFn: async (snapshot: AlertPreferences) => {
      await writeStorage(ALERTS_KEY, JSON.stringify(snapshot));
      if (!user)
        return 'Групу збережено на пристрої. Увійдіть через Google, щоб увімкнути сповіщення.';

      await saveNotificationSettings(toSettings(queue, snapshot));
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings });

      if (snapshot.outageEnabled || snapshot.changeEnabled) {
        const registration = await registerPushDevice();
        return registration === 'registered'
          ? 'Налаштування збережено'
          : 'Налаштування збережено. Push недоступний на цьому пристрої.';
      }

      await deactivateStoredDevice();
      return 'Сповіщення вимкнено';
    },
  });

  useEffect(() => {
    let active = true;

    (async () => {
      if (user && settings.isSuccess) {
        return;
      }

      if (!user && ready) {
        const raw = await readStorage(ALERTS_KEY);
        if (!active || !raw) {
          return;
        }

        try {
          const parsed = JSON.parse(raw) as AlertPreferences;
          if (isAlertPreferences(parsed) && active) {
            setLocalPreferences(parsed);
          }
        } catch {
          return;
        }
      }
    })().catch((error: unknown) => {
      if (active) setMessage(toApiError(error).message);
    });

    return () => {
      active = false;
    };
  }, [ready, settings.data, settings.isSuccess, user]);

  async function onSave() {
    setMessage(null);
    try {
      setMessage(await save.mutateAsync(preferences));
    } catch (error) {
      setMessage(toApiError(error).message);
    }
  }

  return {
    preferences,
    setPreferences,
    message,
    onSave,
    isSaving: save.isPending,
    isLoading: Boolean(user) && !settings.isSuccess,
  };
}

function isAlertPreferences(value: AlertPreferences): boolean {
  return (
    typeof value?.outageEnabled === 'boolean' &&
    typeof value?.changeEnabled === 'boolean' &&
    (value?.notifyBefore === 30 ||
      value?.notifyBefore === 60 ||
      value?.notifyBefore === 120)
  );
}
