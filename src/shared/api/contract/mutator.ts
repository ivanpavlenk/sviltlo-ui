import type { AxiosRequestConfig } from 'axios';

import { authClient } from '../auth-client';
import { publicClient } from '../public-client';

const prefix = '/api/v1';

// Operations the OpenAPI document does not protect with a bearer token.
// mutator.spec.ts fails when this list drifts from that document.
const publicPaths = [
  '/health',
  '/schedules',
  '/auth/google',
  '/auth/refresh',
  '/auth/logout',
];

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
  return publicPaths.some((path) => url === path || url.startsWith(`${path}/`));
}
