import axios from 'axios';

import { ApiContractError } from './contract/read-response';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiContractError) {
    return new ApiError(error.message, 0);
  }

  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;

    if (status === 0) {
      return new ApiError("Немає з'єднання з сервером", 0);
    }

    if (status === 401) {
      return new ApiError('Потрібно увійти знову', 401);
    }

    if (status === 400) {
      return new ApiError('Перевірте дані і спробуйте ще раз', 400);
    }

    return new ApiError('Не вдалося виконати запит', status);
  }

  return new ApiError('Не вдалося виконати запит', 0);
}
