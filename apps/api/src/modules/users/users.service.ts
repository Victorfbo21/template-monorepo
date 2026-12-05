import type {
  CreateUserInput,
  ListUsersQuery,
  UpdateUserInput,
  User,
  UserList,
} from '@repo/contracts';
import { isUniqueViolation } from '../../shared/errors/database.js';
import { ConflictError, NotFoundError } from '../../shared/errors/app-error.js';
import type { UserRecord, UsersRepository } from './users.repository.js';

export type UsersService = ReturnType<typeof createUsersService>;

export function createUsersService(repository: UsersRepository) {
  return {
    async list(query: ListUsersQuery): Promise<UserList> {
      const { rows, total } = await repository.list(query);
      return { data: rows.map(toUser), meta: { page: query.page, limit: query.limit, total } };
    },

    async findById(id: number): Promise<User> {
      return toUser(assertFound(await repository.findById(id), id));
    },

    async create(data: CreateUserInput): Promise<User> {
      return toUser(await rejectDuplicates(() => repository.create(data)));
    },

    async update(id: number, data: UpdateUserInput): Promise<User> {
      return toUser(assertFound(await rejectDuplicates(() => repository.update(id, data)), id));
    },

    async delete(id: number): Promise<void> {
      if (!(await repository.delete(id))) throw userNotFound(id);
    },
  };
}

/** A unicidade é garantida pelo banco, o que evita a corrida de "consultar antes de gravar". */
async function rejectDuplicates<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (isUniqueViolation(error)) throw new ConflictError('Já existe um usuário com este e-mail');
    throw error;
  }
}

function assertFound(record: UserRecord | undefined, id: number): UserRecord {
  if (!record) throw userNotFound(id);
  return record;
}

function userNotFound(id: number) {
  return new NotFoundError(`Usuário ${id} não encontrado`);
}

function toUser(record: UserRecord): User {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    createdAt: record.created_at.toISOString(),
    updatedAt: record.updated_at.toISOString(),
  };
}
