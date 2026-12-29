import {
  ExecutionContext,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AdminAuthGuard, signAdminToken } from './admin-auth.guard.js';

function createMockContext(authHeader?: string): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        headers: authHeader ? { authorization: authHeader } : {},
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('AdminAuthGuard', () => {
  const guard = new AdminAuthGuard();
  const originalSecret = process.env.ADMIN_AUTH_SECRET;

  beforeEach(() => {
    process.env.ADMIN_AUTH_SECRET = 'test-secret-key';
  });

  afterEach(() => {
    process.env.ADMIN_AUTH_SECRET = originalSecret;
  });

  it('menolak request tanpa header Authorization Bearer', () => {
    expect(() => guard.canActivate(createMockContext())).toThrow(
      UnauthorizedException,
    );
  });

  it('menolak token yang tidak valid atau dimodifikasi', () => {
    expect(() =>
      guard.canActivate(createMockContext('Bearer token.palsu')),
    ).toThrow(UnauthorizedException);
  });

  it('mengizinkan akses jika token admin valid', () => {
    const token = signAdminToken('admin', 'test-secret-key');

    expect(guard.canActivate(createMockContext(`Bearer ${token}`))).toBe(true);
  });

  it('melempar InternalServerErrorException jika ADMIN_AUTH_SECRET belum diatur', () => {
    delete process.env.ADMIN_AUTH_SECRET;
    const token = signAdminToken('admin', 'test-secret-key');

    expect(() =>
      guard.canActivate(createMockContext(`Bearer ${token}`)),
    ).toThrow(InternalServerErrorException);
  });
});
