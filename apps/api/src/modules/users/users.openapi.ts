import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  CreateUserSchema,
  ErrorResponseSchema,
  IdParamSchema,
  ListUsersQuerySchema,
  UpdateUserSchema,
  UserListSchema,
  UserSchema,
} from '@repo/contracts';
import { jsonBody, jsonResponse } from '../../docs/helpers.js';

export function registerUsersDocs(registry: OpenAPIRegistry): void {
  const tags = ['Usuários'];
  const path = '/api/users';
  const byId = `${path}/{id}`;

  const validationError = jsonResponse('Erro de validação', ErrorResponseSchema);
  const notFound = jsonResponse('Usuário não encontrado', ErrorResponseSchema);
  const conflict = jsonResponse('E-mail já cadastrado', ErrorResponseSchema);

  registry.registerPath({
    method: 'get',
    path,
    tags,
    summary: 'Lista usuários',
    request: { query: ListUsersQuerySchema },
    responses: { 200: jsonResponse('Página de usuários', UserListSchema), 400: validationError },
  });

  registry.registerPath({
    method: 'post',
    path,
    tags,
    summary: 'Cria um usuário',
    request: { body: jsonBody(CreateUserSchema) },
    responses: {
      201: jsonResponse('Usuário criado', UserSchema),
      400: validationError,
      409: conflict,
    },
  });

  registry.registerPath({
    method: 'get',
    path: byId,
    tags,
    summary: 'Busca um usuário',
    request: { params: IdParamSchema },
    responses: { 200: jsonResponse('Usuário', UserSchema), 404: notFound },
  });

  registry.registerPath({
    method: 'patch',
    path: byId,
    tags,
    summary: 'Atualiza um usuário',
    request: { params: IdParamSchema, body: jsonBody(UpdateUserSchema) },
    responses: {
      200: jsonResponse('Usuário atualizado', UserSchema),
      400: validationError,
      404: notFound,
      409: conflict,
    },
  });

  registry.registerPath({
    method: 'delete',
    path: byId,
    tags,
    summary: 'Remove um usuário',
    request: { params: IdParamSchema },
    responses: { 204: { description: 'Usuário removido' }, 404: notFound },
  });
}
