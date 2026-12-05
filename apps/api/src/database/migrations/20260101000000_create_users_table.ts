import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 120).notNullable();
    table.string('email', 255).notNullable().unique();
    table
      .specificType('created_at', 'datetime2(3)')
      .notNullable()
      .defaultTo(knex.raw('SYSUTCDATETIME()'));
    table
      .specificType('updated_at', 'datetime2(3)')
      .notNullable()
      .defaultTo(knex.raw('SYSUTCDATETIME()'));
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('users');
}
