import 'reflect-metadata';

import { Actor } from '../../../../shared/contracts/actor.js';
import { DocumentDto } from '../dto/document_dto.js';
import { LineShapeDto } from '../dto/line_shape_dto.js';
import { RectShapeDto } from '../dto/rect_shape_dto.js';
import { SaveProjectDto } from '../dto/save_project_dto.js';
import { ProjectSnapshotParser } from '../parsers/project_snapshot_parser.js';

function dto(): SaveProjectDto {
  const line = Object.assign(new LineShapeDto(), {
    type: 'project/LineShape',
    id: 'l1',
    x1: 0,
    y1: 0,
    x2: 8,
    y2: 4,
  });
  const rect = Object.assign(new RectShapeDto(), {
    type: 'project/RectShape',
    id: 'r1',
    x: 1,
    y: 2,
    width: 30,
    height: 40,
  });
  const document = Object.assign(new DocumentDto(), {
    type: 'project/Document',
    shapes: [line, rect],
  });
  return Object.assign(new SaveProjectDto(), {
    type: 'project/Project',
    id: 'p1',
    name: '  Canvas  ',
    updatedAt: 10,
    document,
  });
}

describe('ProjectSnapshotParser', () => {
  const parser = new ProjectSnapshotParser();
  const actor = new Actor('owner', 'ada', ['user'], new Set(['user']));

  it('maps a client snapshot to a save command', () => {
    const command = parser.toSaveCommand('p1', dto(), actor);

    expect(command.name.value).toBe('Canvas');
    expect(command.document.shapes).toHaveLength(2);
    expect(command.actorId).toBe('owner');
  });

  it('rejects a body id that differs from the path id', () => {
    let error: unknown;
    try {
      parser.toSaveCommand('p2', dto(), actor);
    } catch (caught) {
      error = caught;
    }

    expect(error).toMatchObject({
      kind: 'validation',
      messageKey: 'project.err_invalid',
    });
  });

  it('defaults a missing document to an empty document', () => {
    const input = Object.assign(new SaveProjectDto(), {
      id: 'p1',
      name: 'Canvas',
    });

    expect(parser.toSaveCommand('p1', input, actor).document.shapes).toEqual([]);
  });
});
