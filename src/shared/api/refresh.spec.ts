import { AxiosError, type AxiosResponse } from 'axios';

import { refreshAccessToken } from './refresh';

const { post, getRefreshToken, setSession, clearSession } = vi.hoisted(() => ({
  post: vi.fn(),
  getRefreshToken: vi.fn(),
  setSession: vi.fn(),
  clearSession: vi.fn(),
}));

vi.mock('./public-client', () => ({
  publicClient: { post },
}));

vi.mock('./session', () => ({
  getRefreshToken,
  setSession,
  clearSession,
}));

const tokens = {
  accessToken: 'new-access',
  refreshToken: 'new-refresh',
};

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

beforeEach(() => {
  post.mockReset();
  getRefreshToken.mockReset();
  setSession.mockReset();
  clearSession.mockReset();
  setSession.mockResolvedValue(undefined);
  clearSession.mockResolvedValue(undefined);
  getRefreshToken.mockReturnValue('refresh-1');
});

describe('refreshAccessToken', () => {
  it('does nothing when there is no refresh token', async () => {
    getRefreshToken.mockReturnValue(null);

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(post).not.toHaveBeenCalled();
  });

  it('shares one request between overlapping callers', async () => {
    let resolvePost: (value: { data: typeof tokens }) => void = () => undefined;
    post.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePost = resolve;
        }),
    );

    const first = refreshAccessToken();
    const second = refreshAccessToken();

    expect(post).toHaveBeenCalledTimes(1);
    resolvePost({ data: tokens });

    await expect(first).resolves.toBe('new-access');
    await expect(second).resolves.toBe('new-access');
    expect(setSession).toHaveBeenCalledTimes(1);
    expect(setSession).toHaveBeenCalledWith(tokens);
  });

  it('clears the session when the refresh token is rejected', async () => {
    post.mockRejectedValue(httpError(401));

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(clearSession).toHaveBeenCalledOnce();
    expect(setSession).not.toHaveBeenCalled();
  });

  it('leaves the session in place when refresh fails for another reason', async () => {
    post.mockRejectedValue(httpError(500));

    await expect(refreshAccessToken()).rejects.toBeInstanceOf(AxiosError);
    expect(clearSession).not.toHaveBeenCalled();
  });

  it('does not store tokens if the session changed during the request', async () => {
    getRefreshToken.mockReturnValueOnce('old').mockReturnValue('newer');
    post.mockResolvedValue({ data: tokens });

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(setSession).not.toHaveBeenCalled();
  });
});
