import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { signAdminToken } from './admin-auth.guard.js';
import { getAdminAuthSecret, getAdminCredentials } from './auth-config.js';

export class AdminLoginDto {
  username!: string;
  password!: string;
}

@Controller('auth')
export class AuthController {
  @Post('login')
  login(@Body() body: AdminLoginDto) {
    const username = body?.username?.trim();
    const password = body?.password;

    if (!username || !password) {
      throw new BadRequestException('Username dan password wajib diisi');
    }

    const { username: expectedUser, password: expectedPass } =
      getAdminCredentials();
    const secret = getAdminAuthSecret();

    if (username !== expectedUser || password !== expectedPass) {
      throw new UnauthorizedException('Username atau password admin salah');
    }

    const accessToken = signAdminToken(username, secret);
    return {
      accessToken,
      username,
      role: 'admin',
    };
  }
}
