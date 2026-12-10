import {
  getSvitloOdesaAPI,
  type RegisterDeviceRequestDtoPlatform,
} from '@/shared/api/contract/generated/client';

const api = getSvitloOdesaAPI();

export async function registerDevice(
  pushToken: string,
  platform: RegisterDeviceRequestDtoPlatform,
): Promise<void> {
  await api.registerDevice({ pushToken, platform });
}

export async function deactivateDevice(pushToken: string): Promise<void> {
  await api.deactivateDevice({ pushToken });
}
