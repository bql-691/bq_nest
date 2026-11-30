import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './app/auth/public_decorator.js';

@ApiTags('health')
@Controller()
export class AppController {
  @ApiOperation({ summary: '旧版静态健康检查', deprecated: true })
  @Public()
  @Get('health')
  health(): { status: string } {
    return { status: 'ok' };
  }
}
