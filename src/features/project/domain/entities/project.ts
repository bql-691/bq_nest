import type { DomainEvent } from '../../../../shared/domain/domain_event.js';
import { ProjectCreatedEvent } from '../events/project_created_event.js';
import { ProjectDocumentReplacedEvent } from '../events/project_document_replaced_event.js';
import { ProjectRenamedEvent } from '../events/project_renamed_event.js';
import { ProjectId } from '../values/project_id.js';
import { ProjectName } from '../values/project_name.js';
import type { Document } from './document.js';

export class Project {
  private constructor(
    readonly id: ProjectId,
    private name: ProjectName,
    private document: Document,
    readonly ownerId: string,
    private updatedAt: number,
    private version: number,
    private isNew: boolean,
    private readonly events: DomainEvent[] = [],
  ) {}

  static create(input: {
    id: ProjectId;
    name: ProjectName;
    document: Document;
    ownerId: string;
    now: number;
  }): Project {
    const project = new Project(
      input.id,
      input.name,
      input.document,
      input.ownerId,
      input.now,
      0,
      true,
    );
    project.record(new ProjectCreatedEvent(input.id.value, input.name.value, input.now));
    return project;
  }

  static restore(input: {
    id: ProjectId;
    name: ProjectName;
    document: Document;
    ownerId: string;
    updatedAt: number;
    version: number;
  }): Project {
    return new Project(
      input.id,
      input.name,
      input.document,
      input.ownerId,
      input.updatedAt,
      input.version,
      false,
    );
  }

  rename(name: ProjectName, now: number): void {
    if (this.name.equals(name)) return;
    this.name = name;
    this.touch(now);
    this.record(new ProjectRenamedEvent(this.id.value, name.value, now));
  }

  replaceDocument(document: Document, now: number): void {
    this.document = document;
    this.touch(now);
    this.record(new ProjectDocumentReplacedEvent(this.id.value, now));
  }

  isOwnedBy(ownerId: string): boolean {
    return this.ownerId === ownerId;
  }

  pullEvents(): readonly DomainEvent[] {
    const events = [...this.events];
    this.events.length = 0;
    return events;
  }

  markPersisted(version: number): void {
    this.version = version;
    this.isNew = false;
  }

  get nameValue(): ProjectName {
    return this.name;
  }

  get documentValue(): Document {
    return this.document;
  }

  get updatedAtValue(): number {
    return this.updatedAt;
  }

  get versionValue(): number {
    return this.version;
  }

  get isNewProject(): boolean {
    return this.isNew;
  }

  private touch(now: number): void {
    this.updatedAt = now;
  }

  private record(event: DomainEvent): void {
    this.events.push(event);
  }
}
