import type { Project } from '../../domain/entities/project.js';

export class ProjectSummaryReadModel {
  readonly type = 'project/Project' as const;

  constructor(
    readonly id: string,
    readonly name: string,
    readonly updatedAt: number,
  ) {}

  static fromEntity(project: Project): ProjectSummaryReadModel {
    return new ProjectSummaryReadModel(
      project.id.value,
      project.nameValue.value,
      project.updatedAtValue,
    );
  }
}
