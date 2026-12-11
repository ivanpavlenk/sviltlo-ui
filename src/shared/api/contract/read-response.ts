import type { ZodType } from 'zod';

export class ApiContractError extends Error {
  readonly issues: unknown;

  constructor(call: string, issues: unknown) {
    super(`Контракт ${call} не збігається з відповіддю сервера`);
    this.name = 'ApiContractError';
    this.issues = issues;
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

  const error = new ApiContractError(call, result.error.issues);
  console.error(error.message, error.issues);
  throw error;
}
