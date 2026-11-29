import { z } from 'zod';
import { DocumentDto } from './document_dto.js';

export const SaveProjectDto = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  updatedAt: z.number().optional(),
  document: DocumentDto.optional(),
});
