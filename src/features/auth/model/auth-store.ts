import { create } from 'zustand';
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  hydrateSession,
  toApiError,
} from '@/shared/api';
import { refreshAccessToken } from '@/shared/api/refresh';
import { subscribeToSessionCleared } from '@/shared/api/session';
import { queryClient } from '@/shared/lib/query/query-client';
import {
  getMe,
  loginWithGoogle,
  logout,
  type CurrentUser,
} from '@/entities/user';

type AuthState = {
  user: CurrentUser | null;
  ready: boolean;
  error: string | null;
  retry: () => void;
  signIn: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
};

let initialization: Promise<void> | undefined;
let stopWatchingSession: (() => void) | undefined;

export const useAuth = create<AuthState>((set) => ({
  user: null,
  ready: false,
  error: null,
  retry: () => {
    void initializeAuth();
  },
  signIn: async (idToken) => {
    await loginWithGoogle(idToken);
    try {
      const user = await getMe();
      queryClient.clear();
      set({ user, error: null, ready: true });
    } catch (error) {
      await clearSession();
      throw error;
    }
  },
  signOut: async () => {
    try {
      await logout();
    } finally {
      queryClient.clear();
      set({ user: null, error: null, ready: true });
    }
  },
}));

export function initializeAuth(): Promise<void> {
  watchSessionCleared();

  if (initialization) return initialization;
  useAuth.setState({ ready: false, error: null });
  initialization = restoreSession().finally(() => {
    useAuth.setState({ ready: true });
    initialization = undefined;
  });
  return initialization;
}

async function restoreSession(): Promise<void> {
  try {
    await hydrateSession();
    if (!getAccessToken() && getRefreshToken()) await refreshAccessToken();
    const user = getAccessToken() ? await getMe() : null;
    useAuth.setState({ user });
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.status === 401) {
      await clearSession().catch(() => undefined);
    } else {
      useAuth.setState({ error: apiError.message });
    }
  }
}

function watchSessionCleared() {
  if (stopWatchingSession) return;

  stopWatchingSession = subscribeToSessionCleared(() => {
    queryClient.clear();
    useAuth.setState({ user: null, error: null });
  });
}
