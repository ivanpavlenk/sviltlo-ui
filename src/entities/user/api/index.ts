import {
  clearSession,
  getRefreshToken,
  publicClient,
  setSession,
} from '@/shared/api';
import { getSvitloOdesaAPI } from '@/shared/api/contract/generated/client';
import {
  GetCurrentUserResponse,
  GetGoogleClientIdResponse,
  LoginWithGoogleResponse,
} from '@/shared/api/contract/generated/schemas';
import { readResponse } from '@/shared/api/contract/read-response';

import type { AuthTokens, CurrentUser } from '../model/user';

const api = getSvitloOdesaAPI();

export async function getGoogleClientId(): Promise<string> {
  const payload = await api.getGoogleClientId();
  const data = readResponse(
    GetGoogleClientIdResponse,
    payload,
    'GET /auth/google/client-id',
  );

  return data.clientId;
}

export async function loginWithGoogle(idToken: string): Promise<AuthTokens> {
  const payload = await api.loginWithGoogle({ idToken });
  const data = readResponse(
    LoginWithGoogleResponse,
    payload,
    'POST /auth/google',
  );

  await setSession(data);
  return data;
}

export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();

  try {
    if (refreshToken) {
      await publicClient.post('/auth/logout', { refreshToken });
    }
  } finally {
    await clearSession();
  }
}

export async function getMe(): Promise<CurrentUser> {
  const payload = await api.getCurrentUser();

  return readResponse(GetCurrentUserResponse, payload, 'GET /auth/me');
}
