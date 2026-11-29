import type { Project } from '../../entities/project.js';

export class ProjectAccessPolicy {
  static canRead(project: Project, actorId: string, canWriteAny: boolean): boolean {
    return project.isOwnedBy(actorId) || canWriteAny;
  }
}
