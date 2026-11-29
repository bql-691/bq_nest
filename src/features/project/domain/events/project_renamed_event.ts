import { DomainEvent } from '../../../../shared/domain/domain_event.js';

export class ProjectRenamedEvent extends DomainEvent {
  constructor(
    readonly projectId: string,
    readonly name: string,
    occurredAt: number,
  ) {
    super(occurredAt);
  }
}
