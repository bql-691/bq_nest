import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import type { DomainEvent } from '../../../../shared/domain/domain_event.js';
import { IEventBus } from '../../../../shared/ports/i_event_bus.js';
import { SaveProjectCommand } from '../commands/save_project_command.js';
import { GetProjectQuery } from '../queries/get_project_query.js';
import { ListProjectsQuery } from '../queries/list_projects_query.js';
import { ProjectApplication } from '../project_application.js';
import { Document } from '../../domain/entities/document.js';
import { LineShape } from '../../domain/entities/line_shape.js';
import { Project } from '../../domain/entities/project.js';
import { IProjectRepository } from '../../domain/i_infra/repositories/i_project_repository.js';
import { ProjectId } from '../../domain/values/project_id.js';
import { ProjectName } from '../../domain/values/project_name.js';
import { ShapeId } from '../../domain/values/shape_id.js';

class InMemoryProjects extends IProjectRepository {
  readonly items: Project[] = [];

  list(ownerId: string): Promise<Project[]> {
    return Promise.resolve(this.items.filter((item) => item.ownerId === ownerId));
  }

  get(id: string): Promise<Project | null> {
    return Promise.resolve(this.items.find((item) => item.id.value === id) ?? null);
  }

  save(project: Project): Promise<void> {
    if (project.isNewProject) {
      this.items.push(project);
      project.markPersisted(1);
      return Promise.resolve();
    }

    const index = this.items.findIndex((item) => item.id.value === project.id.value);
    if (index >= 0) this.items[index] = project;
    else this.items.push(project);
    project.markPersisted(project.versionValue + 1);
    return Promise.resolve();
  }
}

class FakeEventBus extends IEventBus {
  readonly events: DomainEvent[] = [];

  publish(event: DomainEvent): Promise<void> {
    this.events.push(event);
    return Promise.resolve();
  }
}

function lineDocument(): Document {
  return Document.create([
    LineShape.create({
      id: ShapeId.create('l1'),
      x1: 0,
      y1: 0,
      x2: 8,
      y2: 4,
    }),
  ]);
}

function saveCommand(actorId: string, canWriteAny = false): SaveProjectCommand {
  return new SaveProjectCommand(
    ProjectId.create('p1'),
    ProjectName.create('  Canvas  '),
    lineDocument(),
    actorId,
    canWriteAny,
  );
}

describe('ProjectApplication', () => {
  it('saves a project and publishes the creation event', async () => {
    const projects = new InMemoryProjects();
    const events = new FakeEventBus();
    const application = new ProjectApplication(projects, events);

    const saved = await application.save(saveCommand('owner'));

    expect(saved.project).toMatchObject({
      id: 'p1',
      name: 'Canvas',
      document: {
        type: 'project/Document',
        shapes: [{ id: 'l1', type: 'project/LineShape' }],
      },
    });
    expect(saved.project.updatedAt).toBeGreaterThan(0);
    expect(events.events).toHaveLength(1);
  });

  it('hides a project from someone who does not own it', async () => {
    const projects = new InMemoryProjects();
    const application = new ProjectApplication(projects, new FakeEventBus());
    await application.save(saveCommand('owner'));

    await expect(
      application.get(new GetProjectQuery(ProjectId.create('p1'), 'stranger', false)),
    ).rejects.toMatchObject({
      type: DomainErrorEnum.NotFound,
      messageKey: 'project.err_not_found',
    });
  });

  it('lets an admin open another user project', async () => {
    const projects = new InMemoryProjects();
    const application = new ProjectApplication(projects, new FakeEventBus());
    await application.save(saveCommand('owner'));

    await expect(
      application.get(new GetProjectQuery(ProjectId.create('p1'), 'admin', true)),
    ).resolves.toMatchObject({
      id: 'p1',
      name: 'Canvas',
    });
  });

  it('lists summaries without the document', async () => {
    const projects = new InMemoryProjects();
    const application = new ProjectApplication(projects, new FakeEventBus());
    await application.save(saveCommand('owner'));

    const summaries = await application.list(new ListProjectsQuery('owner'));

    expect(summaries).toEqual([
      {
        type: 'project/Project',
        id: 'p1',
        name: 'Canvas',
        updatedAt: expect.any(Number),
      },
    ]);
    expect(summaries[0]).not.toHaveProperty('document');
  });

  it('publishes a document replacement event when saving an existing project', async () => {
    const projects = new InMemoryProjects();
    const events = new FakeEventBus();
    const application = new ProjectApplication(projects, events);
    await application.save(saveCommand('owner'));
    events.events.length = 0;

    await application.save(saveCommand('owner'));

    expect(events.events).toHaveLength(1);
    expect(events.events[0]?.constructor.name).toBe('ProjectDocumentReplacedEvent');
  });
});
