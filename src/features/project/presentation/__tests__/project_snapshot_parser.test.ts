import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import { Actor } from '../../../../shared/contracts/actor.js';
import { SaveProjectDto } from '../dto/save_project_dto.js';
import type { z } from 'zod';
import { ProjectSnapshotParser } from '../parsers/project_snapshot_parser.js';

type SaveProjectPayload = z.infer<typeof SaveProjectDto>;

function dto(): SaveProjectPayload {
  return {
    id: 'p1',
    name: '  Canvas  ',
    updatedAt: 10,
    document: {
      type: 'project/Document',
      shapes: [
        {
          type: 'project/LineShape',
          id: 'l1',
          x1: 0,
          y1: 0,
          x2: 8,
          y2: 4,
        },
        {
          type: 'project/RectShape',
          id: 'r1',
          x: 1,
          y: 2,
          width: 30,
          height: 40,
        },
      ],
    },
  };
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
      type: DomainErrorEnum.Validation,
      messageKey: 'project.err_invalid',
    });
  });

  it('defaults a missing document to an empty document', () => {
    const input: SaveProjectPayload = {
      id: 'p1',
      name: 'Canvas',
    };

    expect(parser.toSaveCommand('p1', input, actor).document.shapes).toEqual([]);
  });
});
