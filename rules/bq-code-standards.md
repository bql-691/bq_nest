# 代码硬约束

文件放置、命名和注入以 `doc/项目文档/代码撰写规范.md` 和 `doc/框架/规范/代码边界/服务端差异.md` 为准。业务行为以用户请求里写出路径的业务文档和模块主文档为准。两者对同一件事写出不同要求时，停止实现，向用户列出这些原文。

本模块指本次要改的 `src/features/<目录名>`。基础应用迭代中，本模块指文件名括号中的 `src/app/<目录>`。

## 分层

| 层             | 可以依赖                                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| `domain`       | 本模块 `domain`，以及 `src/shared/domain`、`src/shared/contracts` 的纯类型                                           |
| `application`  | 本模块 `domain`，以及 `src/shared/domain`、`src/shared/contracts`、`src/shared/ports`                                |
| `infra`        | 本模块 `domain`，以及 `src/infra`、`src/shared`                                                                      |
| `presentation` | 本模块 `application`、`domain`，以及 `src/app/auth`、`src/app/http`、`src/shared/contracts` 和项目架构写出的其他模块 |

`src/app` 不写业务用例。`domain` 不引用 Controller，也不引用 Prisma、Zod、class-validator、class-transformer。没有内容的层不建空目录。

仓储接口放在 `domain/i_infra/repositories`，Gateway 接口放在 `domain/i_infra/gateways`，其他端口放在 `domain/i_infra/ports`。接口只表达业务能力，不出现 SQL；repository 返回领域对象，gateway 返回领域查询模型。

聚合根是外部唯一可以修改的实体。Controller 和其他模块不绕过聚合根改内部实体。

登录返回 `LoginResult`，其中 `accessToken`、`refreshToken` 是凭证，`user` 的类型是 `UserProfileReadModel`。`passwordHash` 不出现在这个结果里。

用例失败时抛 `AppError.notFound('...')`。用例不组装 `{ code, message, data }`。

## 文件规模与注释

- 文件规模阈值见 `doc/框架/规范/代码边界/文件规模.md`，由 `npm run check:size` 校验。
- 公开文件头、导出类型/类/函数必须有中文注释；历史文件见 `scripts/comment-baseline.json`。
- 新增文件不能继续扩大 comment baseline；重写历史文件时逐步移除对应豁免。
- 查询、映射、指标、投影、事务不要挤在一个 repository 或 writer 中；超过阈值先拆职责，再调整阈值。
- 契约包按业务能力分目录，不把所有类型塞进单个静态文件；规则见 `doc/框架/规范/代码边界/契约结构.md`。

## 注入与入口

- 用例、仓储使用 `@Injectable()`，并写入所在 `Module` 的 `providers`。模块内默认单例。不要在用例里 `new` 仓储。
- 端口用 `{ provide: 端口, useClass: 实现 }` 绑定一次。用例构造函数声明端口类型，不声明 Prisma 或 Argon2id。
- `src/features/<name>/<name>_module.ts` 声明 Controller、用例和端口绑定。它不写业务判断。文件顶部导入 `./i18n/index.js`。
- 副作用 import 放在文件最上方，单独成行。类型使用 `import type`。
- 注入字段用完整类型名的小驼峰：`projectRepository`、`passwordHasher`、`securityApplication`；不写 `projects`、`hasher`、`app`、`repo`。
- 模块只导出跨模块契约，例如 `PRINCIPAL_READER`；不导出 `I*Repository`。
- Query、ReadModel 在 application；Infra 实现 Domain 的 Gateway/Repository。
- Infra 的持久化转换用 `*Convertor`，只放 `infra/persistence`；不建 `*Mapper`。
- Infra 不建 `queries/mappers/metrics` 目录；异步投影放 `infra/workers/<name>_projector.ts` + `infra/workers/projections/*_projection.ts`。

## 路由与文案

- 路由写在本模块 Controller 上。公开路由加 `@Public()`，其余需要登录。`@Body({ schema })` 声明 Zod schema，不接受 `unknown`。
- 实现一篇功能模块文档时，不修改 `src/app/http/**`、`src/app/auth/**`。
- 文案放进该模块的 `i18n`，同时提供 `zh` 和 `en`。`AppError` 和 DTO 的 `message` 使用文案键。异常过滤器按 `Accept-Language` 翻译。成功响应用 `common.ok`；内置 HTTP 异常和 Swagger 操作说明也用文案 key。
- 相对导入写到文件，并带 `.js` 后缀。没有 `@/` 别名。同一功能模块内部使用相对路径。不引用其他模块的 `infra`。

## 命名

目录和文件使用小写蛇形。类使用帕斯卡。函数和方法使用小驼峰。一个文件只导出一个模型、类型或枚举。

| 种类     | 形式                                                   | 例子                                      |
| -------- | ------------------------------------------------------ | ----------------------------------------- |
| 模块     | `*_module.ts`，类名 `名称Module`                       | `security_module.ts`                      |
| 用例     | `*_application.ts`，类名 `名称Application`             | `security_application.ts`                 |
| 控制器   | `*_controller.ts`，类名 `名称Controller`               | `auth_controller.ts`                      |
| 入参     | `*_dto.ts`，只放在 `presentation/dto`；导出 Zod schema | `login_dto.ts`                            |
| 仓储实现 | `*_repository.ts`，放在 `infra/persistence`            | `prisma_user_repository.ts`               |
| 接口     | 抽象类。端口文件 `i_` 前缀、类名 `I` 前缀              | `i_user_repository.ts`、`IUserRepository` |
| 实体     | 业务名文件，类名不加 `Entity` 后缀                     | `user.ts`、`project.ts`、`document.ts`    |
| 值对象   | 业务名文件，类名不加 `Value` 后缀                      | `project_name.ts`                         |
| 读模型   | `*_read_model.ts`，类名 `*ReadModel`                   | `user_profile_read_model.ts`              |
| 结果     | `*_result.ts`，类名 `*Result`                          | `login_result.ts`                         |
| 事件     | `*_event.ts`，类名 `*Event`                            | `user_registered_event.ts`                |
| 枚举     | `*_enum.ts`，类名 `*Enum`                              | `role_enum.ts`                            |
| 文案     | `zh_cn.ts`、`en_us.ts`                                 | `zh_cn.ts`                                |
| 测试     | `__tests__/<subject>.test.ts`                          | `__tests__/security_application.test.ts`  |
| e2e      | `test/*.e2e-spec.ts`                                   | `test/app.e2e-spec.ts`                    |

## 环境与依赖

- 密钥只放在仓库根目录的 `.env`。`.env` 不提交。JWT 使用 `JWT_SECRET` / `JWT_REFRESH_SECRET` / `JWT_ACCESS_EXPIRES_IN` / `JWT_REFRESH_EXPIRES_IN` / `JWT_ISSUER` / `JWT_AUDIENCE` / `JWT_ALGORITHM`。
- 依赖和技术选型以 `rules/bq-tech-gates.md`、`scripts/tech-baseline.json` 和 `doc/框架/规范/技术选型/README.md` 为准。
- 实现一篇功能模块文档时，不在 `package.json` 增加依赖；确需新增走技术选型门禁。
