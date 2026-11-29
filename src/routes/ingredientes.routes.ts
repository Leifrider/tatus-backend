import { NextFunction, Response, Router } from 'express';
import { AuthenticatedRequest, requireAuth } from '../middlewares/auth';
import {
  createIngredienteSchema,
  updateIngredienteSchema,
  uuidParamSchema,
} from '../schemas/ingrediente.schema';

const router = Router();

router.use(requireAuth);

// READ - Listar ingredientes do usuário logado
router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { data, error } = await req.supabase!
      .from('ingredientes')
      .select('id, nome, quantidade, imagem_url, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

// CREATE - Adicionar novo ingrediente
router.post('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const payload = createIngredienteSchema.parse(req.body);

    const { data, error } = await req.supabase!
      .from('ingredientes')
      .insert({
        user_id: req.user!.id,
        nome: payload.nome,
        quantidade: payload.quantidade,
        imagem_url: payload.imagem_url ?? null,
      })
      .select('id, nome, quantidade, imagem_url, created_at')
      .single();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
});

// UPDATE - Atualizar ingrediente existente
router.put('/:id', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const payload = updateIngredienteSchema.parse(req.body);

    const { data, error } = await req.supabase!
      .from('ingredientes')
      .update(payload)
      .eq('id', id)
      .select('id, nome, quantidade, imagem_url, created_at')
      .single();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

// DELETE - Remover ingrediente
router.delete('/:id', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = uuidParamSchema.parse(req.params);

    const { error } = await req.supabase!.from('ingredientes').delete().eq('id', id);

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
