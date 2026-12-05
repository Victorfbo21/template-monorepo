import { ensureDatabase } from '../src/database/ensure-database.js';
import { createDatabase } from '../src/database/knex.js';
import { loadEnv } from '../src/shared/config/env.js';

export default async function setup() {
  const env = loadEnv();
  if (!env.DB_NAME.endsWith('_test')) {
    throw new Error(`Os testes exigem um banco terminado em "_test", e não "${env.DB_NAME}".`);
  }

  await ensureDatabase(env);

  const db = createDatabase(env);
  try {
    await db.migrate.latest();
  } finally {
    await db.destroy();
  }
}
