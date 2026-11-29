import { z } from 'zod';

export const uuidParamSchema = z.object({
  id: z.string().uuid('ID de ingrediente inválido.'),
});

export const createIngredienteSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  quantidade: z
    .string()
    .trim()
    .min(1, 'Informe a quantidade.')
    .max(50, 'A quantidade deve ter no máximo 50 caracteres.'),
  imagem_url: z.string().url('URL de imagem inválida.').nullable().optional(),
});

export const updateIngredienteSchema = createIngredienteSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Envie ao menos um campo para atualizar.' }
);

export const gerarReceitaSchema = z.object({
  ingredientes: z
    .array(
      z.object({
        nome: z.string().trim().min(1).max(100),
        quantidade: z.string().trim().min(1).max(50),
      })
    )
    .min(1, 'Cadastre pelo menos 1 ingrediente para gerar uma receita.')
    .max(40, 'Limite máximo de 40 ingredientes por requisição.'),
});
