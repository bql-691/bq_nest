import type { Document } from '../../domain/entities/document.js';
import type { ProjectId } from '../../domain/values/project_id.js';
import type { ProjectName } from '../../domain/values/project_name.js';

export class SaveProjectCommand {
  constructor(
    readonly id: ProjectId,
    readonly name: ProjectName,
    readonly document: Document,
    readonly actorId: string,
    readonly canWriteAny: boolean,
  ) {}
}
