import { AxiosError, type AxiosResponse } from 'axios';

import { ApiError, toApiError } from './api-error';

function httpError(status: number): AxiosError {
  const response = {
    status,
    data: null,
    statusText: '',
    headers: {},
    config: { headers: {} },
  } as AxiosResponse;

  return new AxiosError(
    'request failed',
    undefined,
    undefined,
    undefined,
    response,
  );
}

describe('toApiError', () => {
  it('returns the same API error', () => {
    const error = new ApiError('Вже відомо', 409);

    expect(toApiError(error)).toBe(error);
  });

  it('explains a missing connection', () => {
    expect(toApiError(new AxiosError('network'))).toMatchObject({
      message: "Немає з'єднання з сервером",
      status: 0,
    });
  });

  it('maps known HTTP statuses and keeps the rest generic', () => {
    expect(toApiError(httpError(401)).message).toBe('Потрібно увійти знову');
    expect(toApiError(httpError(400)).message).toBe(
      'Перевірте дані і спробуйте ще раз',
    );
    expect(toApiError(httpError(500))).toMatchObject({
      message: 'Не вдалося виконати запит',
      status: 500,
    });
  });

  it('hides an unexpected error', () => {
    expect(toApiError(new Error('secret token'))).toMatchObject({
      message: 'Не вдалося виконати запит',
      status: 0,
    });
  });
});
