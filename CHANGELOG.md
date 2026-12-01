# Changelog

## 0.1.0 - 2026-11-29

- 领域/应用/基础设施/命名向 `bq_react` 的 80/20 约定对齐。
- 错误模型改为单一 `AppError(status, messageKey, details)` + 一个 `AppExceptionFilter`。
- `app` 收为应用壳，Prisma/Cache/EventBus 移到 `src/infra`；`app_module` 移入 `src/app`，Swagger 拆到 bootstrap。
- 用 `nestjs-cls` 提供请求上下文、`X-Request-Id`、语言和 `Actor`，避免 `Scope.REQUEST`。
- security：`User` 聚合、`Username` / `PasswordHash` / `Roles` 值对象、`PasswordPolicy`、`UserRegisteredEvent`。
- project：`Project` 聚合、`Document` / `LineShape` / `RectShape` 值对象、`ProjectAccessPolicy`、领域事件。
- project 应用层增加 Command / Query / ReadModel / Result，DTO + Parser 收口请求。
- project 增加 `version` 乐观锁和 `project_version` migration。
- security 的 `AuthGuard` 移到 `app/auth`，`SecurityModule` 只导出 `PRINCIPAL_READER`。
- 新增 `check:structure`、`check:naming`、`check:architecture`、`check:docs`、`check:i18n`、`check:tech`。
- 默认移除 `@nestjs/observe`、`@nestjs/mau` 和未使用的 passport 依赖；Observe 后续作为 opt-in。
- 更新 README、架构、模块、基础应用和框架文档。
- 移除 `doc/基础知识` 和 ADR；框架说明收口到 `doc/框架/`。
- 新增技术选型规范（JWT、数据库/Prisma、Redis、队列、日志、限流、测试）和 `scripts/tech-baseline.json`；`check:tech` 按允许/禁止清单校验依赖。
- 新增 `bq-tech-gates`、`bq-dev-gates`、`bq-workflow` 规则和 `bq-plan-module`、`bq-test-module`、`bq-tech-select` 技能。
- `CurrentUserReadModel` / `GetCurrentUserQuery` 改为 `UserProfileReadModel` / `GetUserProfileQuery`；`@CurrentUser()` 装饰器和 `Actor` 保持不变。
- `create.sh` 支持 `--no-doc` / `--no-rules`，并保留门禁脚本。
- `create.sh` 在改名后重新格式化生成物，修复默认生成项目 `npm run check` 的 `format:check` 失败；新增 `check:generator` 生成物回归检查。
- 新增 `VERSION` / `CHANGELOG.md`，版本升至 `0.1.0`。
- 请求校验从 class-validator/class-transformer 切到 **Zod 4 + `StandardSchemaValidationPipe`**。
- 口令从 bcrypt 切到 **Argon2id（`@node-rs/argon2`）**。
- JWT 改为短期 access token + refresh token rotation；增加 `RefreshToken` 表、`/auth/refresh`、`/auth/logout`，校验 `iss`/`aud`/`alg`。
- 缓存改为 **`@nestjs/cache-manager` + Keyv**；默认内存，`REDIS_URL` 配置后使用 `@keyv/redis`；ioredis 只留给队列/锁。
- 新增 `@nestjs/terminus` 健康检查、`@nestjs/schedule`、`@nestjs/swagger`、`@nestjs/throttler`、helmet 和 Zod 环境变量校验。
- Swagger 补 `@ApiTags` / `@ApiOperation` / `@ApiBearerAuth`；登录、注册限流 5 次/分钟，refresh/logout 20 次/分钟。
- 框架层文案国际化：成功响应、内置 HTTP 异常、Swagger 操作说明统一走中英文 key；Swagger 提供 `/docs/zh`、`/docs/en`。
- 删除错误枚举、错误目录和分层过滤器；错误模型收敛为 `AppError` + `AppExceptionFilter`，响应保持 `{ code, message, data }`。
- `common` 文案补 HTTP 状态和 API 操作说明；`I18n.has` 用于判断文案 key；框架异常不再输出 Nest 默认英文句子。
- 移除旧 `GET /health` 静态端点和 `AppController`；健康检查只保留 `/health/live`、`/health/ready`。
- 业务不变量用 422，冲突用 409；状态由 `AppError` 工厂直接表达。
- `tech-baseline` 区分 runtime/dev/opt-in/forbidden；`@nestjs/authentication`、`@nestjs/authorization`、`@nestjs/mail`、`@nestjs/storage`、`@nestjs/resilience`、`@nestjs/idempotency`、`@nestjs/observe` 作为 opt-in。

## 0.0.1

- 初始 NestJS 脚手架。
