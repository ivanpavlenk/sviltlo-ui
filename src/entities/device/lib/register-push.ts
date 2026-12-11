import { Platform } from 'react-native';
import Constants from 'expo-constants';

import {
  deleteStorage,
  readStorage,
  writeStorage,
} from '@/shared/lib/expo-storage/storage';

import { deactivateDevice, registerDevice } from '../api';

const PUSH_KEY = 'svitlo.pushToken';

export async function registerPushDevice(): Promise<'registered' | 'skipped'> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') {
    return 'skipped';
  }

  const Notifications = await import('expo-notifications');
  const Device = await import('expo-device');

  if (!Device.isDevice) {
    return 'skipped';
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('outages', {
      name: 'Відключення',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  let status = current.status;

  if (status !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }

  if (status !== 'granted') {
    return 'skipped';
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (typeof projectId !== 'string' || projectId.length === 0) {
    return 'skipped';
  }

  const token = await Notifications.getExpoPushTokenAsync({ projectId });

  if (!/^(ExponentPushToken|ExpoPushToken)\[[^\]\s]+\]$/.test(token.data)) {
    return 'skipped';
  }

  await registerDevice(token.data, Platform.OS);
  await writeStorage(PUSH_KEY, token.data);
  return 'registered';
}

export async function deactivateStoredDevice(): Promise<void> {
  const token = await readStorage(PUSH_KEY);

  if (!token) {
    return;
  }

  await deactivateDevice(token);
  await deleteStorage(PUSH_KEY);
}
