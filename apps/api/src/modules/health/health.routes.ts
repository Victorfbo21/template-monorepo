import type { HealthResponse } from '@repo/contracts';
import { Router } from 'express';
import type { Knex } from 'knex';

const READINESS_TIMEOUT_MS = 3_000;

export function createHealthRouter(db: Knex): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json({ status: 'ok' } satisfies HealthResponse);
  });

  router.get('/ready', async (req, res) => {
    try {
      await withTimeout(Promise.resolve(db.raw('SELECT 1')), READINESS_TIMEOUT_MS);
      res.json({ status: 'ok' } satisfies HealthResponse);
    } catch (error) {
      req.log.warn({ err: error }, 'Banco de dados indisponível');
      res.status(503).json({ status: 'unavailable' } satisfies HealthResponse);
    }
  });

  return router;
}

async function withTimeout<T>(promise: Promise<T>, milliseconds: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('Tempo esgotado')), milliseconds);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
