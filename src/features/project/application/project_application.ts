import { Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../shared/domain/domain_error_enum.js';
import { IEventBus } from '../../../shared/ports/i_event_bus.js';
import { Project } from '../domain/entities/project.js';
import { IProjectRepository } from '../domain/i_infra/repositories/i_project_repository.js';
import { ProjectAccessPolicy } from '../domain/services/policies/project_access_policy.js';
import type { SaveProjectCommand } from './commands/save_project_command.js';
import type { GetProjectQuery } from './queries/get_project_query.js';
import type { ListProjectsQuery } from './queries/list_projects_query.js';
import { ProjectDetailReadModel } from './read_models/project_detail_read_model.js';
import { ProjectSummaryReadModel } from './read_models/project_summary_read_model.js';
import { SaveProjectResult } from './results/save_project_result.js';

@Injectable()
export class ProjectApplication {
  constructor(
    private projectRepository: IProjectRepository,
    private eventBus: IEventBus,
  ) {}

  async list(query: ListProjectsQuery): Promise<ProjectSummaryReadModel[]> {
    const projects = await this.projectRepository.list(query.actorId);
    return projects.map((project) => ProjectSummaryReadModel.fromEntity(project));
  }

  async get(query: GetProjectQuery): Promise<ProjectDetailReadModel> {
    const project = await this.projectRepository.get(query.id.value);
    this.assertCanRead(project, query.actorId, query.canWriteAny);
    return ProjectDetailReadModel.fromEntity(project);
  }

  async save(command: SaveProjectCommand): Promise<SaveProjectResult> {
    const now = Date.now();
    const existing = await this.projectRepository.get(command.id.value);

    if (!existing) {
      const project = Project.create({
        id: command.id,
        name: command.name,
        document: command.document,
        ownerId: command.actorId,
        now,
      });
      await this.projectRepository.save(project);
      await this.publish(project);
      return SaveProjectResult.fromEntity(project);
    }

    this.assertCanRead(existing, command.actorId, command.canWriteAny);
    existing.replaceDocument(command.document, now);
    existing.rename(command.name, now);
    await this.projectRepository.save(existing);
    await this.publish(existing);
    return SaveProjectResult.fromEntity(existing);
  }

  private assertCanRead(
    project: Project | null,
    actorId: string,
    canWriteAny: boolean,
  ): asserts project is Project {
    if (!project || !ProjectAccessPolicy.canRead(project, actorId, canWriteAny)) {
      throw new DomainError(DomainErrorEnum.NotFound, 'project.err_not_found');
    }
  }

  private async publish(project: Project): Promise<void> {
    for (const event of project.pullEvents()) {
      await this.eventBus.publish(event);
    }
  }
}
