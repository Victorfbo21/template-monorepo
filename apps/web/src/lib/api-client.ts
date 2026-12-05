import { ErrorResponseSchema, type ErrorResponse } from '@repo/contracts';
import type { z } from 'zod';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: NonNullable<ErrorResponse['errors']> = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Chamada do navegador à API através do proxy `/api/*`, validando a resposta com o contrato. */
export async function apiFetch<Schema extends z.ZodType>(
  path: `/api/${string}`,
  schema: Schema,
  init?: RequestInit,
): Promise<z.infer<Schema>> {
  const response = await request(path, init);
  return schema.parse(await response.json());
}

export async function apiSend(path: `/api/${string}`, init: RequestInit): Promise<void> {
  await request(path, init);
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set('content-type', 'application/json');

  const response = await fetch(path, { ...init, headers });
  if (response.ok) return response;

  const body = ErrorResponseSchema.safeParse(await response.json().catch(() => null));
  throw new ApiError(
    body.data?.message ?? 'Não foi possível concluir a requisição',
    response.status,
    body.data?.errors,
  );
}
