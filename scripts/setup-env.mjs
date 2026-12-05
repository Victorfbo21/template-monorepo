// Cria os arquivos .env a partir dos exemplos, sem sobrescrever os que já existem.
import { constants } from 'node:fs';
import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

for (const directory of ['', 'apps/api/', 'apps/web/']) {
  try {
    await copyFile(
      `${root}${directory}.env.example`,
      `${root}${directory}.env`,
      constants.COPYFILE_EXCL,
    );
    console.log(`Criado ${directory}.env`);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}
