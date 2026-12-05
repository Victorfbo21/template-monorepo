import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Knex } from 'knex';

interface MigrationFile {
  name: string;
  file: string;
}

const MIGRATION_FILE = /^(?!.*\.(?:d|test)\.ts$).*\.(?:ts|js)$/;

/**
 * Registra as migrations sem a extensão do arquivo. Assim o mesmo banco aceita `.ts`
 * (desenvolvimento) e `.js` (produção) sem o erro "migration directory is corrupt".
 */
export function createMigrationSource(directory: string): Knex.MigrationSource<MigrationFile> {
  return {
    async getMigrations() {
      const entries = await readdir(directory).catch((error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      });

      return entries
        .filter((file) => MIGRATION_FILE.test(file))
        .sort()
        .map((file) => ({ name: path.parse(file).name, file }));
    },
    getMigrationName: (migration) => migration.name,
    getMigration: (migration) =>
      import(pathToFileURL(path.join(directory, migration.file)).href) as Promise<Knex.Migration>,
  };
}
