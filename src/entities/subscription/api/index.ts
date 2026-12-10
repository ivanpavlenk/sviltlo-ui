import { getSvitloOdesaAPI } from '@/shared/api/contract/generated/client';
import { GetNotificationSettingsResponse } from '@/shared/api/contract/generated/schemas';
import { readResponse } from '@/shared/api/contract/read-response';

import type { NotificationSettings } from '../model/subscription';

const api = getSvitloOdesaAPI();

export async function getNotificationSettings(): Promise<NotificationSettings | null> {
  const payload = await api.getNotificationSettings();

  return readResponse(
    GetNotificationSettingsResponse,
    payload,
    'GET /notifications/settings',
  );
}

export async function saveNotificationSettings(
  settings: NotificationSettings,
): Promise<void> {
  await api.saveNotificationSettings(settings);
}
