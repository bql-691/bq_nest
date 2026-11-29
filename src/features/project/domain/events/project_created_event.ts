import { DomainEvent } from '../../../../shared/domain/domain_event.js';

export class ProjectCreatedEvent extends DomainEvent {
  constructor(
    readonly projectId: string,
    readonly name: string,
    occurredAt: number,
  ) {
    super(occurredAt);
  }
}
