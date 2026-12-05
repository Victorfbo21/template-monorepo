import type { ErrorResponse } from '@repo/contracts';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error.js';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' } satisfies ErrorResponse);
};

export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      message: 'Erro de validação',
      errors: error.issues.map((issue) => ({
        path: issue.path.map(String).join('.'),
        message: issue.message,
      })),
    } satisfies ErrorResponse);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message } satisfies ErrorResponse);
    return;
  }

  // Erros do parser de corpo (JSON inválido, payload grande demais) já trazem o status HTTP.
  const status = getClientErrorStatus(error);
  if (status) {
    res.status(status).json({ message: 'Requisição inválida' } satisfies ErrorResponse);
    return;
  }

  req.log.error({ err: error }, 'Erro não tratado');
  res.status(500).json({ message: 'Erro interno do servidor' } satisfies ErrorResponse);
};

function getClientErrorStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('status' in error)) return undefined;
  const { status } = error;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
}
