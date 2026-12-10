import { toApiError } from './api-error';
import { readResponse } from './contract/read-response';
import { RefreshTokensResponse } from './contract/generated/schemas';
import { publicClient } from './public-client';
import { clearSession, getRefreshToken, setSession } from './session';

let refreshRequest: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
  if (refreshRequest) {
    return refreshRequest;
  }

  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    return Promise.resolve(null);
  }

  refreshRequest = publicClient
    .post('/auth/refresh', { refreshToken })
    .then(async ({ data }) => {
      const tokens = readResponse(
        RefreshTokensResponse,
        data,
        'POST /auth/refresh',
      );

      if (getRefreshToken() !== refreshToken) return null;
      await setSession(tokens);
      return tokens.accessToken;
    })
    .catch(async (error: unknown) => {
      if (toApiError(error).status !== 401) throw error;
      if (getRefreshToken() === refreshToken) await clearSession();
      return null;
    })
    .finally(() => {
      refreshRequest = null;
    });

  return refreshRequest;
}
