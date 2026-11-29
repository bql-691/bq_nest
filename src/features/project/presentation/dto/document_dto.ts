import { z } from 'zod';
import { LineShapeDto } from './line_shape_dto.js';
import { RectShapeDto } from './rect_shape_dto.js';

const ShapeDto = z.discriminatedUnion('type', [LineShapeDto, RectShapeDto]);

export const DocumentDto = z.object({
  type: z.string().optional(),
  shapes: z.array(ShapeDto).default([]),
});
