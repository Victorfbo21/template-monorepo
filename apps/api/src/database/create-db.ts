import { loadEnv } from '../shared/config/env.js';
import { ensureDatabase } from './ensure-database.js';

const env = loadEnv();

if (env.NODE_ENV === 'production') {
  process.stderr.write('db:create é destinado apenas a desenvolvimento e testes.\n');
  process.exit(1);
}

await ensureDatabase(env);
process.stdout.write(`Banco "${env.DB_NAME}" disponível.\n`);
