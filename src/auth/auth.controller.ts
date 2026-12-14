import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { CredentialsService } from './credentials.service.js';
import {
  loginSchema,
  registerSchema,
  type LoginDto,
  type RegisterDto,
} from './auth.schemas.js';
import type { User } from '../users/user.entity.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly tokens: TokenService,
  ) {}

  /** Ro'yxatdan o'tish: foydalanuvchi yaratadi va darhol token beradi. */
  @Public()
  @ApiBody({
    schema: z.toJSONSchema(registerSchema, { io: 'input' }) as object,
  })
  @Post('register')
  async register(@Body({ schema: registerSchema }) body: RegisterDto) {
    const user = await this.credentials.register(
      body.name,
      body.email,
      body.password,
    );
    const { accessToken, expiresIn } = await this.tokens.issue(user.id, {
      method: 'password',
    });
    return { user, accessToken, expiresIn };
  }

  /** Kirish: email + parol to'g'ri bo'lsa token beradi. */
  @Public()
  @ApiBody({ schema: z.toJSONSchema(loginSchema, { io: 'input' }) as object })
  @Post('login')
  @HttpCode(200)
  async login(@Body({ schema: loginSchema }) body: LoginDto) {
    const user = await this.credentials.verify(body.email, body.password);
    if (!user) throw new UnauthorizedException("Email yoki parol noto'g'ri");
    const { accessToken, expiresIn } = await this.tokens.issue(user.id, {
      method: 'password',
    });
    return { user, accessToken, expiresIn };
  }

  /** Token bilan joriy foydalanuvchi. */
  @ApiBearerAuth()
  @Get('me')
  me(@CurrentUser() user: User) {
    return user;
  }
}
