import type { DomainEvent } from '../domain/domain_event.js';

export abstract class IEventBus {
  abstract publish(event: DomainEvent): Promise<void>;
}
