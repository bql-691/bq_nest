import { LineShape } from '../../domain/entities/line_shape.js';
import { RectShape } from '../../domain/entities/rect_shape.js';
import type { Project } from '../../domain/entities/project.js';

type ProjectDocumentSnapshot = {
  type: 'project/Document';
  shapes: Array<
    | {
        type: 'project/LineShape';
        id: string;
        x1: number;
        y1: number;
        x2: number;
        y2: number;
      }
    | {
        type: 'project/RectShape';
        id: string;
        x: number;
        y: number;
        width: number;
        height: number;
      }
  >;
};

export class ProjectDetailReadModel {
  readonly type = 'project/Project' as const;

  constructor(
    readonly id: string,
    readonly name: string,
    readonly updatedAt: number,
    readonly document: ProjectDocumentSnapshot,
  ) {}

  static fromEntity(project: Project): ProjectDetailReadModel {
    return new ProjectDetailReadModel(
      project.id.value,
      project.nameValue.value,
      project.updatedAtValue,
      {
        type: 'project/Document',
        shapes: project.documentValue.shapes.map((shape) => {
          if (shape instanceof RectShape) {
            return {
              type: 'project/RectShape' as const,
              id: shape.id.value,
              x: shape.x,
              y: shape.y,
              width: shape.width,
              height: shape.height,
            };
          }
          const line = shape as LineShape;
          return {
            type: 'project/LineShape' as const,
            id: line.id.value,
            x1: line.x1,
            y1: line.y1,
            x2: line.x2,
            y2: line.y2,
          };
        }),
      },
    );
  }
}
