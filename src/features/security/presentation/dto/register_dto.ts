import { z } from 'zod';

export const RegisterDto = z.object({
  username: z.string().trim().min(3, { message: 'security.err_username_length' }),
  password: z.string().min(6, { message: 'security.err_password_length' }),
  confirmPassword: z.string().min(6, { message: 'security.err_password_length' }),
});
