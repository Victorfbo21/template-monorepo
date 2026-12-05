import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import type { Router } from 'express';
import type { Knex } from 'knex';

export interface AppDependencies {
  db: Knex;
}

export interface ApiModule {
  /** Caminho montado sob `/api`, por exemplo `/users`. */
  path: string;
  createRouter(dependencies: AppDependencies): Router;
  registerDocs?(registry: OpenAPIRegistry): void;
}
