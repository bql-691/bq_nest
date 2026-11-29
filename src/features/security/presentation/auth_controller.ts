import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../../app/auth/current_user_decorator.js';
import { Public } from '../../../app/auth/public_decorator.js';
import type { Actor } from '../../../shared/contracts/actor.js';
import { LoginCommand } from '../application/commands/login_command.js';
import { LogoutCommand } from '../application/commands/logout_command.js';
import { RefreshTokenCommand } from '../application/commands/refresh_token_command.js';
import { RegisterUserCommand } from '../application/commands/register_user_command.js';
import { GetUserProfileQuery } from '../application/queries/get_user_profile_query.js';
import { SecurityApplication } from '../application/security_application.js';
import { LoginDto } from './dto/login_dto.js';
import { RefreshTokenDto } from './dto/refresh_token_dto.js';
import { RegisterDto } from './dto/register_dto.js';

type RegisterPayload = z.infer<typeof RegisterDto>;
type LoginPayload = z.infer<typeof LoginDto>;
type RefreshTokenPayload = z.infer<typeof RefreshTokenDto>;

@Controller('auth')
export class AuthController {
  constructor(private securityApplication: SecurityApplication) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.OK)
  register(@Body({ schema: RegisterDto }) dto: RegisterPayload): Promise<void> {
    return this.securityApplication.register(
      new RegisterUserCommand(dto.username, dto.password, dto.confirmPassword),
    );
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body({ schema: LoginDto }) dto: LoginPayload) {
    return this.securityApplication.login(new LoginCommand(dto.username, dto.password));
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body({ schema: RefreshTokenDto }) dto: RefreshTokenPayload) {
    return this.securityApplication.refresh(new RefreshTokenCommand(dto.refreshToken));
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Body({ schema: RefreshTokenDto }) dto: RefreshTokenPayload): Promise<void> {
    return this.securityApplication.logout(new LogoutCommand(dto.refreshToken));
  }

  @Get('me')
  me(@CurrentUser() actor: Actor) {
    return this.securityApplication.me(new GetUserProfileQuery(actor.id));
  }
}
