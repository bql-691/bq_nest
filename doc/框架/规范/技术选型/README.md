# 技术选型

bq_nest 是服务端技术选型脚手架。技术基线由框架版本锁定，项目不逐项选库。本目录规定能用什么、不能用什么、需要时怎么加。

## 原则

- 基线内的库直接用，不比较、不替换。
- 基线外的库先过 [技术选型门禁](../../../../rules/bq-tech-gates.md)，再更新 `scripts/tech-baseline.json`。
- 同一能力只允许一个主库，不并存两套。
- 业务代码不直接依赖基础设施客户端；通过 `domain/i_infra` 端口和 `infra` 适配器使用。
- 不引入厂商遥测、部署绑定或要求账号的默认依赖。
- 官方 `0.x` 包只进 opt-in，不写默认基线。

## 类别

| 能力        | 基线                                       | 文档                                 |
| ----------- | ------------------------------------------ | ------------------------------------ |
| HTTP / API  | NestJS + Express adapter                   | [HTTP 与 API](HTTP与API.md)          |
| 语言 / 构建 | TypeScript ESM + Nest CLI                  | [技术栈](技术栈.md)                  |
| 校验 / DTO  | **Zod 4 + `StandardSchemaValidationPipe`** | [校验与 DTO](校验与DTO.md)           |
| 认证 / JWT  | `@nestjs/jwt` + Argon2id；access + refresh | [认证与 JWT](认证与JWT.md)           |
| 数据库      | Prisma；开发 SQLite，生产 PostgreSQL       | [数据库与 Prisma](数据库与Prisma.md) |
| 缓存        | `@nestjs/cache-manager` + Keyv             | [缓存与 Redis](缓存与Redis.md)       |
| 消息 / 任务 | 需要时用 BullMQ；跨服务用 Kafka/RabbitMQ   | [消息队列](消息队列.md)              |
| 配置 / 文案 | `@nestjs/config`、i18next                  | [配置与国际化](配置与国际化.md)      |
| 日志        | Nest Logger；需要结构化日志时用 pino       | [日志与可观测性](日志与可观测性.md)  |
| 测试        | Vitest + supertest                         | [测试](测试.md)                      |
| 安全 / 限流 | helmet、`@nestjs/throttler`                | [安全与限流](安全与限流.md)          |
| 依赖治理    | `package.json` + `tech-baseline.json`      | [依赖与版本](依赖与版本.md)          |

## 按需

需要某个库但不在基线时，先看 [按需索引](按需索引.md)。索引里没有的，按 [技术选型门禁](../../../../rules/bq-tech-gates.md) 评审，不直接 `npm install`。

## 禁止

- `class-validator`、`class-transformer`、bcrypt 作为新项目默认。
- `@nestjs/mau` 等部署绑定。
- passport 系列作为默认认证方案。
- TypeORM、Mongoose、Sequelize、Knex、Drizzle 作为第二套 ORM。
- 在 `domain` 或 `application` 直接 import Prisma、Redis、队列、HTTP 客户端。
- 未登记依赖、未更新 `tech-baseline.json` 的依赖。
