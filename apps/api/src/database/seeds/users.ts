import type { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  await knex('users').del();

  await knex('users').insert([
    { name: 'Alice Souza', email: 'alice@example.com' },
    { name: 'Bruno Lima', email: 'bruno@example.com' },
  ]);
}
