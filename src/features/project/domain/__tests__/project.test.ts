import { BusinessError } from '../../../../shared/domain/business_error.js';
import { Document } from '../entities/document.js';
import { LineShape } from '../entities/line_shape.js';
import { Project } from '../entities/project.js';
import { RectShape } from '../entities/rect_shape.js';
import { ProjectId } from '../values/project_id.js';
import { ProjectName } from '../values/project_name.js';
import { ShapeId } from '../values/shape_id.js';

function project(): Project {
  return Project.create({
    id: ProjectId.create('p1'),
    name: ProjectName.create('Canvas'),
    document: Document.create([
      LineShape.create({
        id: ShapeId.create('l1'),
        x1: 0,
        y1: 0,
        x2: 8,
        y2: 4,
      }),
    ]),
    ownerId: 'owner',
    now: 10,
  });
}

describe('Project', () => {
  it('records a creation event and starts as a new aggregate', () => {
    const created = project();

    expect(created.isNewProject).toBe(true);
    expect(created.versionValue).toBe(0);
    expect(created.pullEvents()).toHaveLength(1);
  });

  it('records a rename event only when the name changes', () => {
    const created = project();
    created.pullEvents();

    created.rename(ProjectName.create('Canvas'), 20);
    expect(created.pullEvents()).toHaveLength(0);

    created.rename(ProjectName.create('Board'), 20);
    expect(created.nameValue.value).toBe('Board');
    expect(created.pullEvents()).toHaveLength(1);
  });

  it('rejects duplicate shape ids in a document', () => {
    const shape = LineShape.create({
      id: ShapeId.create('same'),
      x1: 0,
      y1: 0,
      x2: 1,
      y2: 1,
    });

    expect(() => Document.create([shape, shape])).toThrow(BusinessError);
  });

  it('rejects a rectangle with no area', () => {
    expect(() =>
      RectShape.create({
        id: ShapeId.create('r1'),
        x: 0,
        y: 0,
        width: 0,
        height: 10,
      }),
    ).toThrow(BusinessError);
  });

  it('marks the aggregate as persisted after a save', () => {
    const created = project();
    created.markPersisted(1);

    expect(created.isNewProject).toBe(false);
    expect(created.versionValue).toBe(1);
  });
});
