import { z } from 'zod';

export const LineShapeDto = z.object({
  type: z.literal('project/LineShape'),
  id: z.string().min(1),
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
});
