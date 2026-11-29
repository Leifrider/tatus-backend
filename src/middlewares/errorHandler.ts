import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Dados de entrada inválidos.',
      detalhes: err.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
    });
    return;
  }

  console.error('[API Error]:', err);
  res.status(500).json({ error: 'Erro interno no servidor.' });
}
