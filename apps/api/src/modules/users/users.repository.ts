import type { CreateUserInput, ListUsersQuery, UpdateUserInput } from '@repo/contracts';
import type { Knex } from 'knex';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  created_at: Date;
  updated_at: Date;
}

export interface UsersRepository {
  list(query: ListUsersQuery): Promise<{ rows: UserRecord[]; total: number }>;
  findById(id: number): Promise<UserRecord | undefined>;
  create(data: CreateUserInput): Promise<UserRecord>;
  update(id: number, data: UpdateUserInput): Promise<UserRecord | undefined>;
  delete(id: number): Promise<boolean>;
}

const TABLE = 'users';

export function createUsersRepository(db: Knex): UsersRepository {
  return {
    async list({ page, limit, search }) {
      const filter = (builder: Knex.QueryBuilder) => {
        if (!search) return;
        const pattern = `%${escapeLike(search)}%`;
        // `whereLike` do Knex força collation case-sensitive no SQL Server; `like` segue a coluna.
        builder.where((where) =>
          where.where('name', 'like', pattern).orWhere('email', 'like', pattern),
        );
      };

      const [rows, count] = await Promise.all([
        db<UserRecord>(TABLE)
          .select('*')
          .modify(filter)
          .orderBy('id', 'asc')
          .limit(limit)
          .offset((page - 1) * limit),
        db(TABLE).modify(filter).count({ total: '*' }).first(),
      ]);

      return { rows: rows as UserRecord[], total: Number(count?.total ?? 0) };
    },

    findById(id) {
      return db<UserRecord>(TABLE).where({ id }).first();
    },

    async create(data) {
      const [row] = await db<UserRecord>(TABLE).insert(data).returning('*');
      return row as UserRecord;
    },

    async update(id, data) {
      const [row] = await db<UserRecord>(TABLE)
        .where({ id })
        .update({ ...data, updated_at: db.raw('SYSUTCDATETIME()') as unknown as Date })
        .returning('*');
      return row as UserRecord | undefined;
    },

    async delete(id) {
      return (await db(TABLE).where({ id }).delete()) > 0;
    },
  };
}

/** No `LIKE` do SQL Server, `%`, `_` e `[` são literais quando envolvidos em colchetes. */
function escapeLike(value: string): string {
  return value.replace(/[%_[]/g, '[$&]');
}
