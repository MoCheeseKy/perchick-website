import { createNestApp } from '../dist/app.js';

let cachedHandler;

async function getHandler() {
  if (!cachedHandler) {
    const app = await createNestApp();
    await app.init();
    cachedHandler = app.getHttpAdapter().getInstance();
  }
  return cachedHandler;
}

export default async function handler(req, res) {
  const appHandler = await getHandler();
  return appHandler(req, res);
}
