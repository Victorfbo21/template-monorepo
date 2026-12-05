// Transforma o starter em um projeto novo. Executa uma única vez e depois se apaga.
//
//   pnpm init-project
//   pnpm init-project --name minha-loja --scope loja --remove-example --yes
import { spawnSync } from 'node:child_process';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const self = fileURLToPath(import.meta.url);

const NAME_PATTERN = /^[a-z][a-z0-9-]*$/;
const IGNORED_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  '.next',
  '.turbo',
  'dist',
  'coverage',
]);
const EXAMPLE_PATHS = [
  'apps/api/src/modules/users',
  'apps/api/src/database/migrations/20260101000000_create_users_table.ts',
  'apps/api/src/database/seeds/users.ts',
  'apps/api/test/users.int.test.ts',
  'apps/web/src/app/users',
  'apps/web/src/features/users',
  'packages/contracts/src/users.ts',
];

const { values: flags } = parseArgs({
  options: {
    name: { type: 'string' },
    scope: { type: 'string' },
    'remove-example': { type: 'boolean' },
    'keep-example': { type: 'boolean' },
    'skip-install': { type: 'boolean' },
    yes: { type: 'boolean', short: 'y' },
  },
});

const options = await readOptions();
await applyExample(options.removeExample);
await renameProject(options);
await resetReleases();
await removeInitializer();
run('node', ['scripts/setup-env.mjs']);

if (!flags['skip-install']) {
  run('pnpm', ['install']);
  run('pnpm', ['format']);
}

console.log(`
Projeto "${options.name}" pronto.

Próximos passos:
  pnpm db:up${options.removeExample ? '' : '\n  pnpm db:migrate && pnpm db:seed'}
  pnpm dev
`);

async function readOptions() {
  const interactive = process.stdin.isTTY && !flags.yes;
  const prompt = interactive
    ? createInterface({ input: process.stdin, output: process.stdout })
    : undefined;
  const ask = async (question, fallback = '') =>
    (prompt ? (await prompt.question(question)).trim() : '') || fallback;

  try {
    const name = flags.name ?? (await ask('Nome do projeto (ex.: minha-loja): '));
    assertName('nome', name);

    const scope = (flags.scope ?? (await ask(`Escopo dos pacotes (@${name}): `, name))).replace(
      /^@/,
      '',
    );
    assertName('escopo', scope);

    let removeExample = flags['remove-example'] ?? false;
    if (!flags['remove-example'] && !flags['keep-example']) {
      removeExample = /^s/i.test(await ask('Remover o CRUD de usuários de exemplo? (s/N): '));
    }

    if (prompt) {
      const answer = await ask('Os arquivos serão reescritos. Continuar? (s/N): ');
      if (!/^s/i.test(answer)) fail('Cancelado. Nada foi alterado.');
    }

    return { name, scope, removeExample };
  } finally {
    prompt?.close();
  }
}

function assertName(label, value) {
  if (!NAME_PATTERN.test(value)) {
    fail(`O ${label} deve começar com letra e usar apenas minúsculas, números e "-".`);
  }
}

/** Remove o exemplo ou, se ele ficar, apaga apenas os comentários marcadores. */
async function applyExample(remove) {
  if (remove) {
    await Promise.all(
      EXAMPLE_PATHS.map((item) => rm(path.join(root, item), { recursive: true, force: true })),
    );
  }

  await rewriteFiles((content) => {
    if (!content.includes('example:users')) return content;

    if (!remove) {
      return content
        .replace(/^.*example:users:(start|end).*\n/gm, '')
        .replace(/ *\/\/ example:users$/gm, '');
    }

    return (
      content
        .replace(/^.*example:users:start[\s\S]*?example:users:end.*\n/gm, '')
        .replace(/^.*example:users.*\n/gm, '')
        // Listas que ficaram vazias.
        .replace(/\[\n\s*\];/g, '[];')
    );
  });
}

async function renameProject({ name, scope }) {
  const databaseName = name.replaceAll('-', '_');

  await rewriteFiles((content) =>
    content
      .replaceAll('template-monorepo', name)
      .replaceAll('template_monorepo', databaseName)
      .replaceAll('@repo/', `@${scope}/`),
  );
}

async function resetReleases() {
  const manifest = { 'apps/api': '0.0.0', 'apps/web': '0.0.0' };
  await writeFile(
    path.join(root, '.release-please-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  for (const app of Object.keys(manifest)) {
    await rm(path.join(root, app, 'CHANGELOG.md'), { force: true });
    await updateJson(path.join(root, app, 'package.json'), (json) => {
      json.version = '0.0.0';
    });
  }
}

async function removeInitializer() {
  await updateJson(path.join(root, 'package.json'), (json) => {
    delete json.scripts['init-project'];
  });
  await rewriteFiles((content) =>
    content.replace(/^<!-- init:start -->[\s\S]*?<!-- init:end -->\n\n?/gm, ''),
  );
  await rm(self);
}

async function rewriteFiles(transform, directory = root) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      const isHuskyInternal = entry.name === '_' && path.basename(directory) === '.husky';
      if (!IGNORED_DIRECTORIES.has(entry.name) && !isHuskyInternal) {
        await rewriteFiles(transform, file);
      }
      continue;
    }

    if (!entry.isFile() || file === self || entry.name.endsWith('.tsbuildinfo')) continue;

    const content = await readFile(file, 'utf8');
    if (content.includes('\0')) continue; // arquivo binário

    const updated = transform(content);
    if (updated !== content) await writeFile(file, updated);
  }
}

async function updateJson(file, change) {
  const json = JSON.parse(await readFile(file, 'utf8'));
  change(json);
  await writeFile(file, `${JSON.stringify(json, null, 2)}\n`);
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) fail(`Falha ao executar "${command} ${args.join(' ')}".`);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
