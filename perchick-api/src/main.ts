import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

function getCorsOrigins(): string[] | false {
  const rawOrigins = process.env.CORS_ORIGIN?.trim();
  if (rawOrigins) {
    return rawOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }
  if (process.env.NODE_ENV !== 'production') {
    return ['http://localhost:3000'];
  }
  return false;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: getCorsOrigins(),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  await app.listen(process.env.PORT ?? 8000);
}
await bootstrap();
