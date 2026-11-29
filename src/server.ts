import app from './app';
import { env } from './config/env';

const port = Number(env.PORT) || 3333;

app.listen(port, () => {
  console.log(`Servidor tatus rodando em http://localhost:${port}`);
});
