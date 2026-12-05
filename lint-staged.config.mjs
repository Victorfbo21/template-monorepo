export default {
  // A flag faz o ESLint usar a configuração mais próxima de cada arquivo, e não a da raiz.
  '*.{js,mjs,cjs,ts,tsx}': [
    'eslint --flag v10_config_lookup_from_file --fix --no-warn-ignored',
    'prettier --write',
  ],
  '*.{json,md,yml,yaml,css}': 'prettier --write',
};
