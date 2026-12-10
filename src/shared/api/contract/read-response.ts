import type { ZodType } from 'zod';

export class ApiContractError extends Error {
  constructor(call: string, issues: unknown) {
    super(`Контракт ${call} не збігається з відповіддю сервера`);
    this.name = 'ApiContractError';
    console.error(this.message, issues);
  }
}

export function readResponse<T>(
  schema: ZodType<T>,
  payload: unknown,
  call: string,
): T {
  const result = schema.safeParse(payload);

  if (result.success) {
    return result.data;
  }

  throw new ApiContractError(call, result.error.issues);
}
