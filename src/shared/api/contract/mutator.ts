import type { AxiosRequestConfig } from 'axios';

import { authClient } from '../auth-client';
import { publicClient } from '../public-client';

const prefix = '/api/v1';

export function apiMutator<T>(config: AxiosRequestConfig): Promise<T> {
  const url = stripPrefix(config.url ?? '');
  const client = isPublic(url) ? publicClient : authClient;

  return client
    .request<T>({ ...config, url })
    .then((response) => response.data);
}

function stripPrefix(url: string): string {
  return url.startsWith(prefix) ? url.slice(prefix.length) : url;
}

function isPublic(url: string): boolean {
  return (
    url.startsWith('/schedules') ||
    url.startsWith('/auth/google') ||
    url.startsWith('/auth/refresh') ||
    url.startsWith('/auth/logout')
  );
}
