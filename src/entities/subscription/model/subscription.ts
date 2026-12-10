import type { SubscriptionSettingsRequestDto } from '@/shared/api/contract/generated/client';

export type NotificationSettings = SubscriptionSettingsRequestDto;

export type NotifyLead = 30 | 60 | 120;
