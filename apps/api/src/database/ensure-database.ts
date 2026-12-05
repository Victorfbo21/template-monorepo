import type { Env } from '../shared/config/env.js';
import { createDatabase } from './knex.js';

/** Cria o banco `env.DB_NAME` caso não exista. O SQL Server não faz isso sozinho. */
export async function ensureDatabase(env: Env): Promise<void> {
  const master = createDatabase(env, 'master');

  try {
    // O nome é validado em env.ts; `??` ainda o escapa como identificador.
    await master.raw('IF DB_ID(?) IS NULL EXEC(?)', [
      env.DB_NAME,
      master.raw('CREATE DATABASE ??', [env.DB_NAME]).toQuery(),
    ]);
  } finally {
    await master.destroy();
  }
}
