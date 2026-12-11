import { AxiosError, type AxiosResponse } from 'axios';

vi.mock('@/shared/api/refresh', () => ({
  refreshAccessToken: vi.fn(),
}));

vi.mock('@/shared/api/session', () => ({
  subscribeToSessionCleared: vi.fn(() => () => undefined),
}));

vi.mock('@/entities/user', () => ({
  getMe: vi.fn(),
  loginWithGoogle: vi.fn(),
  logout: vi.fn(),
}));

vi.mock('@/shared/api', async () => {
  const { toApiError } = await import('@/shared/api/api-error');

  return {
    toApiError,
    clearSession: vi.fn(),
    getAccessToken: vi.fn(),
    getRefreshToken: vi.fn(),
    hydrateSession: vi.fn(),
  };
});

const account = {
  id: '1',
  email: 'a@b.c',
  name: 'A',
  avatar: null,
  createdAt: '2026-01-01T00:00:00.000Z',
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

async function loadAuth() {
  vi.resetModules();
  const api = await import('@/shared/api');
  const users = await import('@/entities/user');
  const refresh = await import('@/shared/api/refresh');
  const auth = await import('@/features/auth/model/auth-store');

  vi.mocked(api.hydrateSession).mockReset();
  vi.mocked(api.clearSession).mockReset();
  vi.mocked(api.getAccessToken).mockReset();
  vi.mocked(api.getRefreshToken).mockReset();
  vi.mocked(users.getMe).mockReset();
  vi.mocked(refresh.refreshAccessToken).mockReset();
  vi.mocked(api.hydrateSession).mockResolvedValue(undefined);
  vi.mocked(api.clearSession).mockResolvedValue(undefined);
  vi.mocked(api.getAccessToken).mockReturnValue(null);
  vi.mocked(api.getRefreshToken).mockReturnValue(null);

  return { api, users, refresh, auth };
}

describe('initializeAuth', () => {
  it('stays signed out when nothing is stored', async () => {
    const { users, auth } = await loadAuth();

    await auth.initializeAuth();

    expect(users.getMe).not.toHaveBeenCalled();
    expect(auth.useAuth.getState()).toMatchObject({
      user: null,
      ready: true,
      error: null,
    });
  });

  it('restores the account when an access token is stored', async () => {
    const { api, users, auth } = await loadAuth();
    vi.mocked(api.getAccessToken).mockReturnValue('access');
    vi.mocked(users.getMe).mockResolvedValue(account);

    await auth.initializeAuth();

    expect(users.getMe).toHaveBeenCalledOnce();
    expect(auth.useAuth.getState().user).toEqual(account);
  });

  it('refreshes a stored session before loading the account', async () => {
    const { api, users, refresh, auth } = await loadAuth();
    vi.mocked(api.getAccessToken)
      .mockReturnValueOnce(null)
      .mockReturnValue('access');
    vi.mocked(api.getRefreshToken).mockReturnValue('refresh');
    vi.mocked(refresh.refreshAccessToken).mockResolvedValue('access');
    vi.mocked(users.getMe).mockResolvedValue(account);

    await auth.initializeAuth();

    expect(refresh.refreshAccessToken).toHaveBeenCalledOnce();
    expect(users.getMe).toHaveBeenCalledOnce();
    expect(auth.useAuth.getState().user).toEqual(account);
  });

  it('clears the session when the stored access token is rejected', async () => {
    const { api, users, auth } = await loadAuth();
    vi.mocked(api.getAccessToken).mockReturnValue('access');
    vi.mocked(users.getMe).mockRejectedValue(httpError(401));

    await auth.initializeAuth();

    expect(api.clearSession).toHaveBeenCalledOnce();
    expect(auth.useAuth.getState()).toMatchObject({
      user: null,
      error: null,
      ready: true,
    });
  });

  it('keeps the session and shows an error when restore fails otherwise', async () => {
    const { api, users, auth } = await loadAuth();
    vi.mocked(api.getAccessToken).mockReturnValue('access');
    vi.mocked(users.getMe).mockRejectedValue(httpError(500));

    await auth.initializeAuth();

    expect(api.clearSession).not.toHaveBeenCalled();
    expect(auth.useAuth.getState()).toMatchObject({
      error: 'Не вдалося виконати запит',
      ready: true,
    });
  });
});
