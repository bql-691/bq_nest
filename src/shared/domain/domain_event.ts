export abstract class DomainEvent {
  constructor(readonly occurredAt: number) {}
}
