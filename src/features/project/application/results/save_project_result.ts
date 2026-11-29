import type { Project } from '../../domain/entities/project.js';
import { ProjectDetailReadModel } from '../read_models/project_detail_read_model.js';

export class SaveProjectResult {
  constructor(readonly project: ProjectDetailReadModel) {}

  static fromEntity(project: Project): SaveProjectResult {
    return new SaveProjectResult(ProjectDetailReadModel.fromEntity(project));
  }
}
