import dotenv from 'dotenv';
import { defineConfig } from 'vitest/config';

dotenv.config({ quiet: true });

// Os testes apagam dados, por isso sempre usam um banco separado com o sufixo `_test`.
const testDatabase = `${process.env.DB_NAME ?? 'template_monorepo'}_test`;
process.env.DB_NAME = testDatabase;

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.int.test.ts'],
    globalSetup: ['test/global-setup.ts'],
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
    env: { DB_NAME: testDatabase, LOG_LEVEL: 'silent' },
  },
});
