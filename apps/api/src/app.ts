import cors from 'cors';
import express, { Router, type Express } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import { createDocsRouter } from './docs/openapi.js';
import { createHealthRouter } from './modules/health/health.routes.js';
import { modules } from './modules/index.js';
import type { Env } from './shared/config/env.js';
import { errorHandler, notFoundHandler } from './shared/middlewares/error-handler.js';
import type { AppDependencies } from './shared/module.js';

export interface AppOptions extends AppDependencies {
  env: Env;
  logger: Logger;
}

export function createApp({ env, logger, ...dependencies }: AppOptions): Express {
  const app = express();

  app.use(
    pinoHttp({
      logger,
      autoLogging: { ignore: (req) => req.url?.startsWith('/health') ?? false },
    }),
  );
  // Sem `upgrade-insecure-requests`, para o /docs funcionar também em HTTP puro.
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
  if (env.CORS_ORIGIN.length > 0) app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));

  app.use('/health', createHealthRouter(dependencies.db));
  if (env.DOCS_ENABLED) app.use('/docs', createDocsRouter(modules));

  const api = Router();
  for (const module of modules) api.use(module.path, module.createRouter(dependencies));
  app.use('/api', api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
