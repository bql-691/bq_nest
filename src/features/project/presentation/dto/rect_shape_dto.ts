import { z } from 'zod';

export const RectShapeDto = z.object({
  type: z.literal('project/RectShape'),
  id: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});
