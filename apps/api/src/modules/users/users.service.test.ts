import { describe, expect, it, vi } from 'vitest';
import { ConflictError, NotFoundError } from '../../shared/errors/app-error.js';
import type { UserRecord, UsersRepository } from './users.repository.js';
import { createUsersService } from './users.service.js';

const record: UserRecord = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
  created_at: new Date('2026-01-01T00:00:00.000Z'),
  updated_at: new Date('2026-01-02T00:00:00.000Z'),
};

function createService(overrides: Partial<UsersRepository> = {}) {
  return createUsersService({
    list: vi.fn().mockResolvedValue({ rows: [record], total: 1 }),
    findById: vi.fn().mockResolvedValue(record),
    create: vi.fn().mockResolvedValue(record),
    update: vi.fn().mockResolvedValue(record),
    delete: vi.fn().mockResolvedValue(true),
    ...overrides,
  });
}

describe('users service', () => {
  it('converte o registro do banco para o contrato público', async () => {
    await expect(createService().list({ page: 1, limit: 10 })).resolves.toEqual({
      data: [
        {
          id: 1,
          name: 'Alice',
          email: 'alice@example.com',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-02T00:00:00.000Z',
        },
      ],
      meta: { page: 1, limit: 10, total: 1 },
    });
  });

  it('lança NotFoundError quando o usuário não existe', async () => {
    const service = createService({
      findById: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(false),
    });

    await expect(service.findById(9)).rejects.toThrow(NotFoundError);
    await expect(service.update(9, { name: 'Novo' })).rejects.toThrow(NotFoundError);
    await expect(service.delete(9)).rejects.toThrow(NotFoundError);
  });

  it.each([2601, 2627])('traduz o erro %i do SQL Server em ConflictError', async (number) => {
    const service = createService({ create: vi.fn().mockRejectedValue({ number }) });

    await expect(service.create({ name: 'Alice', email: record.email })).rejects.toThrow(
      ConflictError,
    );
  });

  it('propaga os demais erros do banco', async () => {
    const failure = new Error('conexão perdida');
    const service = createService({ create: vi.fn().mockRejectedValue(failure) });

    await expect(service.create({ name: 'Alice', email: record.email })).rejects.toBe(failure);
  });
});
