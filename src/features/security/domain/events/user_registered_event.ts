import { DomainEvent } from '../../../../shared/domain/domain_event.js';

export class UserRegisteredEvent extends DomainEvent {
  constructor(
    readonly userId: string,
    readonly username: string,
    occurredAt: number,
  ) {
    super(occurredAt);
  }
}
