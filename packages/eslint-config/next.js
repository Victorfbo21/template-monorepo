import prettier from 'eslint-config-prettier/flat';
import coreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { ignores, typescriptRules } from './base.js';

export const next = [ignores, ...coreWebVitals, ...nextTypescript, typescriptRules, prettier];
