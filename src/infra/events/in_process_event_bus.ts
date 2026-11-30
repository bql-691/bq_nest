import { Injectable } from '@nestjs/common';
import type { DomainEvent } from '../../shared/domain/domain_event.js';
import { IEventBus } from '../../shared/ports/i_event_bus.js';

@Injectable()
export class InProcessEventBus extends IEventBus {
  async publish(_event: DomainEvent): Promise<void> {
    return Promise.resolve();
  }
}
