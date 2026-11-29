import type { ProjectId } from '../../domain/values/project_id.js';

export class GetProjectQuery {
  constructor(
    readonly id: ProjectId,
    readonly actorId: string,
    readonly canWriteAny: boolean,
  ) {}
}
