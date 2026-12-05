import dotenv from 'dotenv';
import { z } from 'zod';

// Em desenvolvimento lê o .env de apps/api; em containers as variáveis já vêm do ambiente.
dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  CORS_ORIGIN: z
    .string()
    .default('')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  DOCS_ENABLED: z.stringbool().default(true),
  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(1433),
  DB_USER: z.string().min(1).default('sa'),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z
    .string()
    .regex(/^[A-Za-z0-9_-]+$/, 'Use apenas letras, números, "_" e "-"')
    .default('template_monorepo'),
  DB_ENCRYPT: z.stringbool().default(true),
  DB_TRUST_SERVER_CERTIFICATE: z.stringbool().default(false),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    process.stderr.write(`Variáveis de ambiente inválidas:\n${z.prettifyError(result.error)}\n`);
    process.exit(1);
  }

  return result.data;
}
