import { z } from 'zod';
import { PaginationMetaSchema, PaginationQuerySchema } from './common.js';

const name = z
  .string()
  .trim()
  .min(2, 'O nome deve ter pelo menos 2 caracteres')
  .max(120, 'O nome deve ter no máximo 120 caracteres');

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('E-mail inválido').max(255, 'O e-mail deve ter no máximo 255 caracteres'))
  // O `pipe` esconde as regras do gerador OpenAPI, então elas são declaradas aqui.
  .meta({ format: 'email', maxLength: 255 });

export const CreateUserSchema = z.object({ name, email });

export const UpdateUserSchema = CreateUserSchema.partial().refine(
  (data) => data.name !== undefined || data.email !== undefined,
  { message: 'Informe ao menos um campo para atualizar' },
);

export const ListUsersQuerySchema = PaginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export const UserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  email: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const UserListSchema = z.object({
  data: z.array(UserSchema),
  meta: PaginationMetaSchema,
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type ListUsersQuery = z.infer<typeof ListUsersQuerySchema>;
export type User = z.infer<typeof UserSchema>;
export type UserList = z.infer<typeof UserListSchema>;
