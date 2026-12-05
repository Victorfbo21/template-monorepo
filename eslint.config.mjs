import { node } from '@repo/eslint-config/node';

// Cobre apenas os arquivos da raiz; cada app e pacote tem a própria configuração.
export default [{ ignores: ['apps/**', 'packages/**'] }, ...node];
