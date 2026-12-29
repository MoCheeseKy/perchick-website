import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { getAdminAuthSecret } from './auth-config.js';

export interface AdminTokenPayload {
  sub: string;
  role: 'admin';
  exp: number;
}

export function signAdminToken(
  username: string,
  secret: string,
  ttlMs = 1000 * 60 * 60 * 8,
): string {
  const payload: AdminTokenPayload = {
    sub: username,
    role: 'admin',
    exp: Date.now() + ttlMs,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const signature = createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminToken(
  token: string,
  secret: string,
): AdminTokenPayload {
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new UnauthorizedException('Format token autentikasi tidak valid');
  }

  const [encodedPayload, signature] = parts;
  const expectedSignature = createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    throw new UnauthorizedException('Token autentikasi tidak valid');
  }

  let payload: AdminTokenPayload;
  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as AdminTokenPayload;
  } catch {
    throw new UnauthorizedException('Payload token tidak dapat dibaca');
  }

  if (payload.role !== 'admin' || !payload.exp || Date.now() > payload.exp) {
    throw new UnauthorizedException('Sesi admin sudah kedaluwarsa');
  }

  return payload;
}

@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Akses ditolak: token Bearer admin wajib disertakan',
      );
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Token autentikasi kosong');
    }

    const secret = getAdminAuthSecret();
    verifyAdminToken(token, secret);
    return true;
  }
}
