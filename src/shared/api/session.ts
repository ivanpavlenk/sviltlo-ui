import {
  deleteStorage,
  readStorage,
  writeStorage,
} from '@/shared/lib/expo-storage/storage';

const ACCESS_KEY = 'svitlo.accessToken';
const REFRESH_KEY = 'svitlo.refreshToken';

let accessToken: string | null = null;
let refreshToken: string | null = null;
let hydrated = false;
const sessionClearedListeners = new Set<() => void>();
export function subscribeToSessionCleared(listener: () => void): () => void {
  sessionClearedListeners.add(listener);
  return () => {
    sessionClearedListeners.delete(listener);
  };
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function getRefreshToken(): string | null {
  return refreshToken;
}

export async function hydrateSession(): Promise<void> {
  if (hydrated) {
    return;
  }

  accessToken = await readStorage(ACCESS_KEY);
  refreshToken = await readStorage(REFRESH_KEY);
  hydrated = true;
}

export async function setSession(tokens: {
  accessToken: string;
  refreshToken: string;
}): Promise<void> {
  accessToken = tokens.accessToken;
  refreshToken = tokens.refreshToken;
  hydrated = true;
  await writeStorage(ACCESS_KEY, tokens.accessToken);
  await writeStorage(REFRESH_KEY, tokens.refreshToken);
}

export async function clearSession(): Promise<void> {
  accessToken = null;
  refreshToken = null;
  hydrated = true;
  sessionClearedListeners.forEach((listener) => listener());
  await Promise.all([deleteStorage(ACCESS_KEY), deleteStorage(REFRESH_KEY)]);
}
