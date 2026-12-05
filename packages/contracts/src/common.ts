import { z } from 'zod';

export const IdParamSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive('O ID deve ser um número inteiro positivo')
    .max(2_147_483_647, 'O ID está fora do intervalo permitido'),
});

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().max(100_000).default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export const PaginationMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});

export type IdParam = z.infer<typeof IdParamSchema>;
export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;
