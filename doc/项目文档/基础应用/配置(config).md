# 配置

## 功能定义

配置由 `@nestjs/config` 加载，启动时用 `src/app/config/env.ts` 的 Zod schema 校验。缺少 `DATABASE_URL`、`JWT_SECRET` 或 `JWT_REFRESH_SECRET` 时应用直接启动失败，不进入半配置状态。

| 入口            | 文件                    | 定义                                     |
| --------------- | ----------------------- | ---------------------------------------- |
| `ConfigModule`  | `src/app/config/env.ts` | 用 `envSchema.parse` 校验环境变量        |
| `ConfigService` | Nest 提供               | 业务代码按 key 读取；密钥用 `getOrThrow` |

## 环境变量

| 键                            | 作用                        |
| ----------------------------- | --------------------------- |
| `PORT`                        | 监听端口，默认 `3000`       |
| `DATABASE_URL`                | Prisma 连接串               |
| `JWT_SECRET`                  | access token 密钥           |
| `JWT_REFRESH_SECRET`          | refresh token 密钥          |
| `JWT_ACCESS_EXPIRES_IN`       | access 有效期，默认 `15m`   |
| `JWT_REFRESH_EXPIRES_IN`      | refresh 有效期，默认 `7d`   |
| `JWT_ISSUER` / `JWT_AUDIENCE` | iss / aud                   |
| `JWT_ALGORITHM`               | `HS256` / `HS384` / `HS512` |
| `CORS_ORIGIN`                 | 前端来源，逗号分隔          |
| `CACHE_TTL_MS`                | 默认缓存 TTL，毫秒          |
| `REDIS_URL`                   | 可选；设置后缓存使用 Redis  |

## 规则

- `.env` 不提交；`.env.example` 只放键和缺省值。
- 业务代码不散落 `process.env`；启动期读取一次，之后用 `ConfigService`。
- 配置值不打印到日志；只打印键名。
- 新增键先更新 `envSchema`、`.env.example` 和本文档。
