import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import ingredientesRoutes from './routes/ingredientes.routes';
import receitaRoutes from './routes/receita.routes';

const app = express();

// 1. Cabeçalhos de Segurança HTTP (HSTS, X-Frame-Options, nosniff, Referrer-Policy, etc.)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    hsts: { maxAge: 63072000, includeSubDomains: true, preload: true },
  })
);

// 2. Política estrita de CORS
const allowedOrigins = [env.FRONTEND_URL.replace(/\/$/, ''), 'http://localhost:5173'];
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        callback(null, true);
      } else {
        callback(new Error('Origem bloqueada pela política de CORS.'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 3. Limitação de tamanho de payload e Rate Limiting contra abuso
app.use(express.json({ limit: '50kb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas requisições. Tente novamente em alguns minutos.' },
});
app.use('/api', apiLimiter);

// 4. Rotas da API
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'tatus-api' });
});

app.use('/api/ingredientes', ingredientesRoutes);
app.use('/api/receita', receitaRoutes);

// 5. Tratamento centralizado de erros
app.use(errorHandler);

export default app;
