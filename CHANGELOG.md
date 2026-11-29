# Changelog

## 0.1.0 - 2026-11-29

- 领域/应用/基础设施/命名向 `bq_react` 的 80/20 约定对齐。
- `DomainError` 改为 `kind + messageKey`，HTTP 状态由 `app/http` 映射。
- security：`User` 聚合、`Username` / `PasswordHash` / `Roles` 值对象、`PasswordPolicy`、`UserRegisteredEvent`。
- project：`Project` 聚合、`Document` / `LineShape` / `RectShape` 值对象、`ProjectAccessPolicy`、领域事件。
- project 应用层增加 Command / Query / ReadModel / Result，DTO + Parser 收口请求。
- project 增加 `version` 乐观锁和 `project_version` migration。
- security 的 `AuthGuard` 移到 `app/auth`，`SecurityModule` 只导出 `PRINCIPAL_READER`。
- 新增 `check:structure`、`check:naming`、`check:architecture`、`check:docs`、`check:i18n`、`check:tech`。
- 移除 `@nestjs/observe`、`@nestjs/mau` 和未使用的 passport 依赖。
- 更新 README、架构、模块、基础应用和框架文档。
- 移除 `doc/基础知识` 和 ADR；框架说明收口到 `doc/框架/`。
- 新增技术选型规范（JWT、数据库/Prisma、Redis、队列、日志、限流、测试）和 `scripts/tech-baseline.json`；`check:tech` 按允许/禁止清单校验依赖。
- 新增 `bq-tech-gates`、`bq-dev-gates`、`bq-workflow` 规则和 `bq-plan-module`、`bq-test-module`、`bq-tech-select` 技能。
- `CurrentUserReadModel` / `GetCurrentUserQuery` 改为 `UserProfileReadModel` / `GetUserProfileQuery`；`@CurrentUser()` 装饰器和 `Actor` 保持不变。
- `create.sh` 支持 `--no-doc` / `--no-rules`，并保留门禁脚本。
- 新增 `VERSION` / `CHANGELOG.md`，版本升至 `0.1.0`。

## 0.0.1

- 初始 NestJS 脚手架。
