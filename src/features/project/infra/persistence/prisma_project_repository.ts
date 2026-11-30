import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../app/prisma/prisma_service.js';
import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import { Document } from '../../domain/entities/document.js';
import { LineShape } from '../../domain/entities/line_shape.js';
import { Project } from '../../domain/entities/project.js';
import { RectShape } from '../../domain/entities/rect_shape.js';
import { IProjectRepository } from '../../domain/i_infra/repositories/i_project_repository.js';
import { ProjectId } from '../../domain/values/project_id.js';
import { ProjectName } from '../../domain/values/project_name.js';

type ProjectRecord = {
  id: string;
  name: string;
  document: string;
  ownerId: string;
  updatedAt: number;
  version: number;
};

@Injectable()
export class PrismaProjectRepository extends IProjectRepository {
  constructor(private prismaService: PrismaService) {
    super();
  }

  async list(ownerId: string): Promise<Project[]> {
    const records = await this.prismaService.project.findMany({
      where: { ownerId },
      orderBy: { updatedAt: 'desc' },
    });
    return records.map(toDomain);
  }

  async get(id: string): Promise<Project | null> {
    const record = await this.prismaService.project.findUnique({ where: { id } });
    return record ? toDomain(record) : null;
  }

  async save(project: Project): Promise<void> {
    const data = {
      name: project.nameValue.value,
      ownerId: project.ownerId,
      updatedAt: project.updatedAtValue,
      document: JSON.stringify(toSnapshot(project.documentValue)),
    };

    if (project.isNewProject) {
      try {
        await this.prismaService.project.create({
          data: { id: project.id.value, ...data, version: 1 },
        });
        project.markPersisted(1);
        return;
      } catch (error) {
        if (isUniqueConflict(error)) {
          throw new DomainError(DomainErrorEnum.Conflict, 'project.err_version_conflict');
        }
        throw error;
      }
    }

    const result = await this.prismaService.project.updateMany({
      where: { id: project.id.value, version: project.versionValue },
      data: { ...data, version: { increment: 1 } },
    });
    if (result.count === 0) {
      throw new DomainError(DomainErrorEnum.Conflict, 'project.err_version_conflict');
    }
    project.markPersisted(project.versionValue + 1);
  }
}

function toDomain(record: ProjectRecord): Project {
  return Project.restore({
    id: ProjectId.restore(record.id),
    name: ProjectName.restore(record.name),
    document: parseDocument(record.document),
    ownerId: record.ownerId,
    updatedAt: record.updatedAt,
    version: record.version,
  });
}

function parseDocument(raw: string): Document {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
  }
  const shapes = (parsed as { shapes?: unknown }).shapes;
  return Document.restore(Array.isArray(shapes) ? shapes.map(parseShape) : []);
}

function parseShape(raw: unknown): LineShape | RectShape {
  if (!raw || typeof raw !== 'object') {
    throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
  }
  const item = raw as Record<string, unknown>;
  const type =
    typeof item.type === 'string'
      ? item.type
      : typeof item.$modelType === 'string'
        ? item.$modelType
        : '';

  if (type.endsWith('RectShape')) {
    return RectShape.restore({
      id: typeof item.id === 'string' ? item.id : '',
      x: Number(item.x),
      y: Number(item.y),
      width: Number(item.width),
      height: Number(item.height),
    });
  }
  if (type.endsWith('LineShape')) {
    return LineShape.restore({
      id: typeof item.id === 'string' ? item.id : '',
      x1: Number(item.x1),
      y1: Number(item.y1),
      x2: Number(item.x2),
      y2: Number(item.y2),
    });
  }
  throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
}

function toSnapshot(document: Document): unknown {
  return {
    type: 'project/Document',
    shapes: document.shapes.map((shape) => {
      if (shape instanceof RectShape) {
        return {
          type: 'project/RectShape',
          id: shape.id.value,
          x: shape.x,
          y: shape.y,
          width: shape.width,
          height: shape.height,
        };
      }
      const line = shape as LineShape;
      return {
        type: 'project/LineShape',
        id: line.id.value,
        x1: line.x1,
        y1: line.y1,
        x2: line.x2,
        y2: line.y2,
      };
    }),
  };
}

function isUniqueConflict(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
