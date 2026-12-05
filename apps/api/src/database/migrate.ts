import { loadEnv } from '../shared/config/env.js';
import { createDatabase } from './knex.js';

const commands = ['latest', 'rollback', 'status', 'seed'] as const;
const command = commands.find((value) => value === process.argv[2]);

if (!command) {
  process.stderr.write(`Uso: migrate <${commands.join('|')}>\n`);
  process.exit(1);
}

const env = loadEnv();
const db = createDatabase(env);

try {
  if (command === 'latest') {
    const [batch, names] = (await db.migrate.latest()) as [number, string[]];
    print(names.length ? `Lote ${batch} aplicado:` : 'Nenhuma migration pendente.', names);
  } else if (command === 'rollback') {
    const [batch, names] = (await db.migrate.rollback()) as [number, string[]];
    print(names.length ? `Lote ${batch} revertido:` : 'Nada para reverter.', names);
  } else if (command === 'status') {
    const [completed, pending] = (await db.migrate.list()) as [
      { name: string }[],
      { name: string }[],
    ];
    print(
      'Aplicadas:',
      completed.map((item) => item.name),
    );
    print(
      'Pendentes:',
      pending.map((item) => item.name),
    );
  } else {
    if (env.NODE_ENV === 'production') {
      throw new Error('Seeds apagam dados e não podem rodar com NODE_ENV=production.');
    }
    const [files] = (await db.seed.run()) as [string[]];
    print('Seeds executados:', files);
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
  process.exitCode = 1;
} finally {
  await db.destroy();
}

function print(title: string, items: string[]) {
  process.stdout.write([title, ...items.map((item) => `  - ${item}`)].join('\n') + '\n');
}
