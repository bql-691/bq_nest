import { Module } from '@nestjs/common';
import { IEventBus } from '../../shared/ports/i_event_bus.js';
import { InProcessEventBus } from './in_process_event_bus.js';

@Module({
  providers: [{ provide: IEventBus, useClass: InProcessEventBus }],
  exports: [IEventBus],
})
export class PlatformModule {}
