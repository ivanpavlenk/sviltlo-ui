import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { apiMutator } from './mutator';

const { publicRequest, authRequest } = vi.hoisted(() => ({
  publicRequest: vi.fn(),
  authRequest: vi.fn(),
}));

vi.mock('../public-client', () => ({
  publicClient: { request: publicRequest },
}));

vi.mock('../auth-client', () => ({
  authClient: { request: authRequest },
}));

const httpMethods = new Set([
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'head',
  'options',
]);

type Operation = { security?: unknown[] };

function contractFile(): string {
  const candidates = [
    resolve('svitlo-odesa-api/packages/svitlo-api-contract/openapi.json'),
    resolve('../svitlo-odesa-api/packages/svitlo-api-contract/openapi.json'),
  ];
  const found = candidates.find((file) => existsSync(file));

  if (!found) {
    throw new Error(
      'OpenAPI contract was not found next to the app or in the CI checkout',
    );
  }

  return found;
}

function requiresAccessToken(operation: Operation): boolean {
  return Array.isArray(operation.security) && operation.security.length > 0;
}

describe('apiMutator', () => {
  beforeEach(() => {
    publicRequest.mockReset();
    authRequest.mockReset();
    publicRequest.mockResolvedValue({ data: { ok: true } });
    authRequest.mockResolvedValue({ data: { ok: true } });
  });

  it('strips the API prefix and returns the response body', async () => {
    await expect(
      apiMutator({ url: '/api/v1/schedules', method: 'GET' }),
    ).resolves.toEqual({ ok: true });

    expect(publicRequest).toHaveBeenCalledWith(
      expect.objectContaining({ url: '/schedules', method: 'GET' }),
    );
    expect(authRequest).not.toHaveBeenCalled();
  });

  it('follows bearer requirements from the OpenAPI document', async () => {
    const spec = JSON.parse(readFileSync(contractFile(), 'utf8')) as {
      paths: Record<string, Record<string, Operation>>;
    };

    for (const [path, item] of Object.entries(spec.paths)) {
      for (const [method, operation] of Object.entries(item)) {
        if (!httpMethods.has(method)) {
          continue;
        }

        publicRequest.mockClear();
        authRequest.mockClear();
        await apiMutator({ url: path, method: method.toUpperCase() });

        const secured = requiresAccessToken(operation);
        const label = `${method.toUpperCase()} ${path}`;
        const stripped = path.startsWith('/api/v1')
          ? path.slice('/api/v1'.length)
          : path;
        const used = secured ? authRequest : publicRequest;
        const unused = secured ? publicRequest : authRequest;

        expect(used, label).toHaveBeenCalledWith(
          expect.objectContaining({
            url: stripped,
            method: method.toUpperCase(),
          }),
        );
        expect(unused, label).not.toHaveBeenCalled();
      }
    }
  });
});
