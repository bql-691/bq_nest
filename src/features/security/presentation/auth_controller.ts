import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CurrentUser } from '../../../app/auth/current_user_decorator.js';
import { Public } from '../../../app/auth/public_decorator.js';
import type { Actor } from '../../../shared/contracts/actor.js';
import { LoginCommand } from '../application/commands/login_command.js';
import { RegisterUserCommand } from '../application/commands/register_user_command.js';
import { GetUserProfileQuery } from '../application/queries/get_user_profile_query.js';
import { SecurityApplication } from '../application/security_application.js';
import { LoginDto } from './dto/login_dto.js';
import { RegisterDto } from './dto/register_dto.js';

@Controller('auth')
export class AuthController {
  constructor(private securityApplication: SecurityApplication) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.OK)
  register(@Body() dto: RegisterDto): Promise<void> {
    return this.securityApplication.register(
      new RegisterUserCommand(dto.username, dto.password, dto.confirmPassword),
    );
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.securityApplication.login(new LoginCommand(dto.username, dto.password));
  }

  @Get('me')
  me(@CurrentUser() actor: Actor) {
    return this.securityApplication.me(new GetUserProfileQuery(actor.id));
  }
}
