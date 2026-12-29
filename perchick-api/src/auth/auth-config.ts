import { InternalServerErrorException } from '@nestjs/common';

export function getAdminAuthSecret(): string {
  const secret = process.env.ADMIN_AUTH_SECRET?.trim();
  if (!secret) {
    throw new InternalServerErrorException(
      'Konfigurasi server tidak lengkap: ADMIN_AUTH_SECRET belum diatur',
    );
  }
  return secret;
}

export function getAdminCredentials(): {
  username: string;
  password: string;
} {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new InternalServerErrorException(
      'Konfigurasi server tidak lengkap: ADMIN_USERNAME dan ADMIN_PASSWORD belum diatur',
    );
  }

  return { username, password };
}
