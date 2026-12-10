import axios from 'axios';

const DEFAULT_TIMEOUT_MS = 15_000;

function getApiBaseUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
}

export function createHttpClient() {
  return axios.create({
    baseURL: getApiBaseUrl(),
    timeout: DEFAULT_TIMEOUT_MS,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });
}
