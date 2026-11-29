# 技术选型门禁

技术基线以 [技术栈](../doc/框架/规范/技术选型/技术栈.md)、`package.json`、`package-lock.json` 和 `scripts/tech-baseline.json` 为准。本文件规定什么时候可以新增或更换依赖。

## 基线

- 基线内的库直接用；不在项目里比较、替换。
- 一个能力只允许一个主库：ORM 只 Prisma；JWT 只 `@nestjs/jwt`；口令只 Argon2id；缓存只 `@nestjs/cache-manager` + Keyv；队列只选一种。
- 依赖必须在 `scripts/tech-baseline.json` 的 runtime/dev/opt-in 清单里。
- 官方 `0.x` 包只进 opt-in，不写默认依赖。
- 版本用 `^` 锁主版本；主版本升级单独提交、单独验证。

## 禁止

- `class-validator`、`class-transformer`（改用 Zod）。
- `bcrypt`（新项目用 Argon2id；已有数据迁移单独评审）。
- passport、passport-jwt、`@nestjs/passport`。
- TypeORM、Mongoose、Sequelize、Knex、Drizzle 作为第二套 ORM。
- `@nestjs/mau`；`@nestjs/observe` 只做 opt-in，不做默认依赖。
- axios 作为服务端默认 HTTP 客户端。
- 未登记依赖、厂商遥测、要求账号的默认依赖。
- 在 `domain` / `application` 直接使用数据库、缓存、队列、HTTP SDK。

## 新增依赖

1. 先看 [按需索引](../doc/框架/规范/技术选型/按需索引.md) 和 [技术栈](../doc/框架/规范/技术选型/技术栈.md)。
2. 写清用途、替代方案、体积/维护/安全风险。
3. 更新 `package.json` 和 `scripts/tech-baseline.json`（runtime/dev 或 optional）。
4. 跑 `npm run check:full`。
5. 提交说明写明“为什么加、为什么不能用基线内的库”。

## 后端常见限制

| 能力        | 允许                                       | 禁止                                        |
| ----------- | ------------------------------------------ | ------------------------------------------- |
| 认证        | `@nestjs/jwt` + Argon2id；access + refresh | passport、手写 JWT、明文口令、bcrypt 新项目 |
| 完整认证    | `@nestjs/authentication`（opt-in）         | 未补 store 就替换现有 JWT                   |
| 数据库      | Prisma；开发 SQLite，生产 PostgreSQL       | TypeORM、Mongoose、Sequelize、Knex、Drizzle |
| 缓存        | `@nestjs/cache-manager` + Keyv             | 在 domain/application 直接 `new Redis`      |
| 队列        | BullMQ / Kafka / RabbitMQ 选一（opt-in）   | 在 application 直接 `queue.add`             |
| HTTP 客户端 | 原生 fetch / undici + infra 端口           | axios 作为默认客户端                        |
| 日志        | Nest Logger / pino                         | 厂商遥测默认开启                            |
| 观测        | Observe / OpenTelemetry / Sentry（opt-in） | 默认接托管 APM                              |
| 限流        | `@nestjs/throttler`                        | 自己写内存计数器                            |
| 测试        | Vitest + supertest                         | Jest、真实第三方服务                        |

## 失败

- `check:tech` 失败就停，不把依赖加到 `package.json` 绕过。
- 需要例外时更新技术基线，并在提交说明记录范围、风险和退出条件。
- 不在业务模块里写“临时依赖”。
