# 数据库与 Prisma

## 固定

- ORM/查询器只用 Prisma；不在项目里并存第二套。
- 开发用 SQLite（`@prisma/adapter-better-sqlite3`）；生产用 PostgreSQL（`@prisma/adapter-pg` + `pg`，opt-in）。
- Schema 在 `prisma/schema.prisma`；迁移在 `prisma/migrations/`，只追加，不改历史。
- 仓储接口在 `domain/i_infra/repositories`，实现放 `infra/persistence`。
- 记录 <-> 聚合的映射在仓储实现里；`domain` 不认识 Prisma 行。
- 事务在 application 或 infra 边界；`domain` 不开事务。

## 规则

- 生产只用 `prisma migrate deploy`，不用 `db push`。
- 不把 Prisma Client 注入 `domain` / `application` / `presentation`。
- 不在 Controller 直接查库；读模型由 application/仓储返回。
- 原生 SQL 只在 `infra`，必须参数化，并在 review 说明原因。
- 聚合保存用 `version` 乐观锁；冲突返回 409，不覆盖。
- `ownerId` 等归属字段由服务端写入；不信任客户端。
- 迁移必须可回滚或有回滚说明；不删列/改类型前先确认数据迁移。
- 不引入 TypeORM、Mongoose、Sequelize、Knex、Drizzle；Drizzle 只作为新项目技术评审项，不并存。

## 环境

- `DATABASE_URL` 只放 `.env`。
- 测试库与开发库分开；e2e 每次重建。
- 生产连接串、备份、恢复、只读副本属于项目交付，不在脚手架默认代码里。
