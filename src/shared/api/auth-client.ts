import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { createHttpClient } from './http';
import { refreshAccessToken } from './refresh';
import { getAccessToken } from './session';

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

export const authClient = createHttpClient();

authClient.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

authClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;

    if (error.response?.status !== 401 || !config || config._retry) {
      throw error;
    }

    config._retry = true;
    const currentToken = getAccessToken();
    const failedAuthorization = config.headers.Authorization;
    const token =
      currentToken && failedAuthorization !== `Bearer ${currentToken}`
        ? currentToken
        : await refreshAccessToken();

    if (!token) {
      throw error;
    }

    config.headers.Authorization = `Bearer ${token}`;
    return authClient(config);
  },
);
