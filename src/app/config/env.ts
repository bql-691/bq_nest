import { z } from 'zod';

export const envSchema = z
  .object({
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(1),
    JWT_REFRESH_SECRET: z.string().min(1),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
    JWT_ISSUER: z.string().default('bq_nest'),
    JWT_AUDIENCE: z.string().default('bq_nest'),
    JWT_ALGORITHM: z.enum(['HS256', 'HS384', 'HS512']).default('HS256'),
    PORT: z.string().default('3000'),
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    CACHE_TTL_MS: z.coerce.number().int().positive().default(60_000),
    REDIS_URL: z.string().url().optional(),
  })
  .passthrough();
