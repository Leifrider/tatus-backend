import { GoogleGenAI } from '@google/genai';
import { NextFunction, Response, Router } from 'express';
import { env } from '../config/env';
import { AuthenticatedRequest, requireAuth } from '../middlewares/auth';
import { gerarReceitaSchema } from '../schemas/ingrediente.schema';

const router = Router();
const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

router.post('/', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { ingredientes } = gerarReceitaSchema.parse(req.body);

    const listaFormatada = ingredientes
      .map((item) => `- ${item.nome} (${item.quantidade})`)
      .join('\n');

    const prompt = `Você é o Chef IA da plataforma tatus. Crie uma receita prática, saborosa e criativa em português utilizando os ingredientes disponíveis abaixo (você pode assumir temperos básicos como sal, água, óleo e pimenta).

Ingredientes disponíveis:
${listaFormatada}

Formate a resposta de forma limpa e direta sem usar asteriscos de markdown, seguindo exatamente esta estrutura:
NOME DA RECEITA:
[Título da receita]

TEMPO DE PREPARO E RENDIMENTO:
[Ex: 25 minutos | 2 porções]

INGREDIENTES UTILIZADOS:
[Lista com quantidades]

MODO DE PREPARO:
1. [Passo 1]
2. [Passo 2]
3. [Passo 3]

DICA DO CHEF TATUS:
[Uma dica rápida de aproveitamento ou finalização]`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const receitaTexto = response.text?.trim();

    if (!receitaTexto) {
      res.status(502).json({ error: 'Não foi possível gerar a receita no momento.' });
      return;
    }

    res.json({ receita: receitaTexto });
  } catch (err) {
    next(err);
  }
});

export default router;
