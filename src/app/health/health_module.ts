import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { InfraModule } from '../../infra/infra_module.js';
import { HealthController } from './health_controller.js';

@Module({
  imports: [TerminusModule, InfraModule],
  controllers: [HealthController],
})
export class HealthModule {}
