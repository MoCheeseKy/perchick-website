import { createNestApp } from './app.js';

async function bootstrap() {
  const app = await createNestApp();
  await app.listen(process.env.PORT ?? 8000);
}
await bootstrap();
