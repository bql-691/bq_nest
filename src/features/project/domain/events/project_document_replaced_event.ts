import { DomainEvent } from '../../../../shared/domain/domain_event.js';

export class ProjectDocumentReplacedEvent extends DomainEvent {
  constructor(
    readonly projectId: string,
    occurredAt: number,
  ) {
    super(occurredAt);
  }
}
