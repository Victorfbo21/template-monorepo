import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { migrationsDirectory } from './knex.js';

const name = process.argv[2];

if (!name || !/^[a-z0-9_]+$/.test(name)) {
  process.stderr.write('Uso: pnpm db:make <nome_em_snake_case>\n');
  process.exit(1);
}

const timestamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const file = path.join(migrationsDirectory, `${timestamp}_${name}.ts`);

const template = `import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {}

export async function down(knex: Knex): Promise<void> {}
`;

await mkdir(migrationsDirectory, { recursive: true });
await writeFile(file, template, { flag: 'wx' });
process.stdout.write(`Migration criada: ${path.relative(process.cwd(), file)}\n`);
