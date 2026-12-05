import { createApp } from '../src/app.js';
import { createDatabase } from '../src/database/knex.js';
import { loadEnv } from '../src/shared/config/env.js';
import { createLogger } from '../src/shared/config/logger.js';

export function createTestApp(overrides: NodeJS.ProcessEnv = {}) {
  const env = loadEnv({ ...process.env, ...overrides });
  const db = createDatabase(env);
  const app = createApp({ env, db, logger: createLogger(env) });

  return { app, db };
}
