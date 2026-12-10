import type { NotificationSettings, NotifyLead } from '@/entities/subscription';

export type AlertPreferences = {
  outageEnabled: boolean;
  notifyBefore: NotifyLead;
  changeEnabled: boolean;
};

export const DEFAULT_ALERTS: AlertPreferences = {
  outageEnabled: true,
  notifyBefore: 30,
  changeEnabled: true,
};

export function fromSettings(
  settings: NotificationSettings | null,
): AlertPreferences {
  if (!settings) {
    return DEFAULT_ALERTS;
  }

  const lead = settings.notifyBefore.find(
    (value): value is NotifyLead =>
      value === 30 || value === 60 || value === 120,
  );

  return {
    outageEnabled: settings.isActive && settings.notifyBefore.length > 0,
    notifyBefore: lead ?? 30,
    changeEnabled: settings.notifyOnChange,
  };
}

export function toSettings(
  queue: string,
  preferences: AlertPreferences,
): NotificationSettings {
  return {
    queue,
    notifyBefore: preferences.outageEnabled ? [preferences.notifyBefore] : [],
    notifyOnChange: preferences.changeEnabled,
    isActive: preferences.outageEnabled || preferences.changeEnabled,
  };
}

export function leadLabel(lead: NotifyLead): string {
  if (lead === 60) return 'За 1 годину до відключення';
  if (lead === 120) return 'За 2 години до відключення';
  return 'За 30 хвилин до відключення';
}
