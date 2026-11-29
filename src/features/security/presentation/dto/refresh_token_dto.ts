import { z } from 'zod';

export const RefreshTokenDto = z.object({
  refreshToken: z.string().min(1, { message: 'security.err_unauthenticated' }),
});
