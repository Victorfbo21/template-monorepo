import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createMigrationSource } from './migration-source.js';

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), 'migrations-'));
});

afterEach(() => rm(directory, { recursive: true, force: true }));

describe('migration source', () => {
  it('usa o mesmo nome para o arquivo .ts e o .js compilado', async () => {
    const files = ['2_b.js', '1_a.ts', '1_a.d.ts', '2_b.js.map', '.gitkeep'];
    await Promise.all(files.map((file) => writeFile(path.join(directory, file), '')));

    const source = createMigrationSource(directory);
    const migrations = await source.getMigrations([]);

    expect(migrations.map((migration) => source.getMigrationName(migration))).toEqual([
      '1_a',
      '2_b',
    ]);
  });

  it('aceita um diretório inexistente', async () => {
    const source = createMigrationSource(path.join(directory, 'nada'));

    await expect(source.getMigrations([])).resolves.toEqual([]);
  });
});
