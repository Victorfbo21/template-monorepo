import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp } from './create-test-app.js';

const { app, db } = createTestApp();

beforeEach(() => db('users').del());
afterAll(() => db.destroy());

const createUser = (name: string, email: string) =>
  request(app).post('/api/users').send({ name, email });

describe('/api/users', () => {
  it('executa o ciclo de criar, buscar, atualizar e remover', async () => {
    const created = await createUser('João Ação', 'Joao@Example.com').expect(201);
    expect(created.body).toMatchObject({ name: 'João Ação', email: 'joao@example.com' });

    const url = `/api/users/${created.body.id}`;
    await request(app).get(url).expect(200);

    const updated = await request(app).patch(url).send({ name: 'João Silva' }).expect(200);
    expect(updated.body).toMatchObject({ name: 'João Silva', email: 'joao@example.com' });
    expect(Date.parse(updated.body.updatedAt)).toBeGreaterThanOrEqual(
      Date.parse(created.body.updatedAt),
    );

    await request(app).delete(url).expect(204);
    await request(app).get(url).expect(404);
    await request(app).delete(url).expect(404);
    await request(app).patch(url).send({ name: 'Ninguém' }).expect(404);
  });

  it('grava os horários em UTC', async () => {
    const created = await createUser('Maria', 'maria@example.com').expect(201);

    expect(Math.abs(Date.now() - Date.parse(created.body.createdAt))).toBeLessThan(60_000);
  });

  it('recusa e-mail duplicado na criação e na atualização', async () => {
    await createUser('Ana', 'ana@example.com').expect(201);
    const other = await createUser('Bia', 'bia@example.com').expect(201);

    await createUser('Ana 2', 'ANA@example.com').expect(409);
    await request(app)
      .patch(`/api/users/${other.body.id}`)
      .send({ email: 'ana@example.com' })
      .expect(409);
  });

  it('pagina e busca tratando curingas como texto', async () => {
    await createUser('Carlos', 'carlos@example.com').expect(201);
    await createUser('100% Real', 'real@example.com').expect(201);
    await createUser('Daniela', 'daniela@example.com').expect(201);

    const page = await request(app).get('/api/users?page=2&limit=2').expect(200);
    expect(page.body.meta).toEqual({ page: 2, limit: 2, total: 3 });
    expect(page.body.data).toHaveLength(1);

    const search = await request(app).get('/api/users').query({ search: '%' }).expect(200);
    expect(search.body.meta.total).toBe(1);

    const byEmail = await request(app).get('/api/users').query({ search: 'DANI' }).expect(200);
    expect(byEmail.body.data[0].name).toBe('Daniela');
  });

  it('valida a entrada', async () => {
    const response = await createUser('A', 'invalido').expect(400);
    expect(response.body.errors.map((error: { path: string }) => error.path)).toEqual([
      'name',
      'email',
    ]);

    await request(app).get('/api/users/abc').expect(400);
    await request(app)
      .post('/api/users')
      .set('Content-Type', 'application/json')
      .send('{')
      .expect(400);
    await request(app).post('/api/users').expect(400);
    await request(app).patch('/api/users/1').send({}).expect(400);
  });
});
