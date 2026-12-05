import { createApp } from './app.js';
import { createDatabase } from './database/knex.js';
import { loadEnv } from './shared/config/env.js';
import { createLogger } from './shared/config/logger.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const env = loadEnv();
const logger = createLogger(env);
const db = createDatabase(env);
const app = createApp({ env, logger, db });

const server = app.listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'Falha ao iniciar o servidor');
    process.exit(1);
  }
  logger.info(`API disponível na porta ${env.PORT} (${env.NODE_ENV})`);
});

let shuttingDown = false;

function shutdown(signal: NodeJS.Signals) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`${signal} recebido, encerrando`);

  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();

  server.close(() => {
    db.destroy()
      .catch((error: unknown) => logger.error({ err: error }, 'Erro ao fechar o banco'))
      .finally(() => process.exit(0));
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
