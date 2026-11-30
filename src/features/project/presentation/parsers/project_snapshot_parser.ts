import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import type { Actor } from '../../../../shared/contracts/actor.js';
import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import { SaveProjectCommand } from '../../application/commands/save_project_command.js';
import { GetProjectQuery } from '../../application/queries/get_project_query.js';
import { ListProjectsQuery } from '../../application/queries/list_projects_query.js';
import { Document } from '../../domain/entities/document.js';
import { LineShape } from '../../domain/entities/line_shape.js';
import { RectShape } from '../../domain/entities/rect_shape.js';
import { ProjectId } from '../../domain/values/project_id.js';
import { ProjectName } from '../../domain/values/project_name.js';
import { ShapeId } from '../../domain/values/shape_id.js';
import { LineShapeDto } from '../dto/line_shape_dto.js';
import { RectShapeDto } from '../dto/rect_shape_dto.js';
import { SaveProjectDto } from '../dto/save_project_dto.js';

type SaveProjectPayload = z.infer<typeof SaveProjectDto>;
type LineShapePayload = z.infer<typeof LineShapeDto>;
type RectShapePayload = z.infer<typeof RectShapeDto>;

@Injectable()
export class ProjectSnapshotParser {
  toSaveCommand(pathId: string, dto: SaveProjectPayload, actor: Actor): SaveProjectCommand {
    if (dto.id !== undefined && dto.id !== pathId) {
      throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
    }

    return new SaveProjectCommand(
      ProjectId.create(pathId),
      ProjectName.create(dto.name),
      Document.create((dto.document?.shapes ?? []).map(toShape)),
      actor.id,
      actor.hasPermission('project:write'),
    );
  }

  toListQuery(actor: Actor): ListProjectsQuery {
    return new ListProjectsQuery(actor.id);
  }

  toGetQuery(pathId: string, actor: Actor): GetProjectQuery {
    return new GetProjectQuery(
      ProjectId.create(pathId),
      actor.id,
      actor.hasPermission('project:write'),
    );
  }
}

function toShape(shape: LineShapePayload | RectShapePayload): LineShape | RectShape {
  if (shape.type === 'project/RectShape') {
    return RectShape.create({
      id: ShapeId.create(shape.id),
      x: shape.x,
      y: shape.y,
      width: shape.width,
      height: shape.height,
    });
  }

  return LineShape.create({
    id: ShapeId.create(shape.id),
    x1: shape.x1,
    y1: shape.y1,
    x2: shape.x2,
    y2: shape.y2,
  });
}
