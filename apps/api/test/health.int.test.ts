import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createTestApp } from './create-test-app.js';

const { app, db } = createTestApp();

afterAll(() => db.destroy());

describe('health', () => {
  it('responde que a API está no ar e o banco acessível', async () => {
    await request(app).get('/health').expect(200, { status: 'ok' });
    await request(app).get('/health/ready').expect(200, { status: 'ok' });
  });

  it('publica o documento OpenAPI', async () => {
    const response = await request(app).get('/docs/openapi.json').expect(200);

    expect(response.body.paths).toHaveProperty('/health/ready');
  });

  it('responde 404 em rotas desconhecidas', async () => {
    await request(app).get('/api/nada').expect(404);
  });
});
