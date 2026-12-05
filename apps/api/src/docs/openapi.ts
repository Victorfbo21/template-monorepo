import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
  OpenApiGeneratorV31,
} from '@asteasolutions/zod-to-openapi';
import { HealthResponseSchema } from '@repo/contracts';
import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { z } from 'zod';
import type { ApiModule } from '../shared/module.js';
import { jsonResponse } from './helpers.js';

extendZodWithOpenApi(z);

export function buildOpenApiDocument(modules: ApiModule[]) {
  const registry = new OpenAPIRegistry();

  registry.registerPath({
    method: 'get',
    path: '/health/ready',
    tags: ['Saúde'],
    summary: 'Verifica a API e a conexão com o banco',
    responses: {
      200: jsonResponse('Pronta', HealthResponseSchema),
      503: jsonResponse('Banco indisponível', HealthResponseSchema),
    },
  });

  for (const module of modules) module.registerDocs?.(registry);

  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: '3.1.0',
    info: { title: 'template-monorepo API', version: '1' },
    servers: [{ url: '/' }],
  });
}

export function createDocsRouter(modules: ApiModule[]): Router {
  const document = buildOpenApiDocument(modules);
  const router = Router();

  router.get('/openapi.json', (_req, res) => {
    res.json(document);
  });
  router.use('/', swaggerUi.serve, swaggerUi.setup(document));

  return router;
}
