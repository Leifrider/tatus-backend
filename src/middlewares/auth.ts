import { NextFunction, Request, Response } from 'express';
import { createUserSupabaseClient, supabasePublic } from '../config/supabase';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
  };
  accessToken?: string;
  supabase?: ReturnType<typeof createUserSupabaseClient>;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Token de autenticação não fornecido.' });
      return;
    }

    const token = authHeader.slice(7).trim();
    const { data, error } = await supabasePublic.auth.getUser(token);

    if (error || !data.user) {
      res.status(401).json({ error: 'Sessão inválida ou expirada.' });
      return;
    }

    req.user = { id: data.user.id, email: data.user.email };
    req.accessToken = token;
    req.supabase = createUserSupabaseClient(token);
    next();
  } catch {
    res.status(401).json({ error: 'Falha na verificação de autenticação.' });
  }
}
