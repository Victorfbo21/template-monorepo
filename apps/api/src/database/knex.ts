import { fileURLToPath } from 'node:url';
import knexFactory, { type Knex } from 'knex';
import type { Env } from '../shared/config/env.js';
import { createMigrationSource } from './migration-source.js';

export const migrationsDirectory = fileURLToPath(new URL('./migrations', import.meta.url));
export const seedsDirectory = fileURLToPath(new URL('./seeds', import.meta.url));

export function createKnexConfig(env: Env, database: string = env.DB_NAME): Knex.Config {
  return {
    client: 'mssql',
    connection: {
      server: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database,
      options: {
        encrypt: env.DB_ENCRYPT,
        trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
      },
    },
    pool: { min: 0, max: env.DB_POOL_MAX },
    migrations: {
      tableName: 'knex_migrations',
      migrationSource: createMigrationSource(migrationsDirectory),
    },
    seeds: {
      directory: seedsDirectory,
      loadExtensions: [import.meta.url.endsWith('.ts') ? '.ts' : '.js'],
    },
  };
}

export function createDatabase(env: Env, database?: string): Knex {
  return knexFactory(createKnexConfig(env, database));
}
