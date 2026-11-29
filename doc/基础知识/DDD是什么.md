# DDD是什么

这里的 DDD 指领域规则写在领域对象上，再用分层规定代码放在哪一层。本仓库用它来规定功能模块的写法。前端 `bq_react` 的四层名称与这里相同。前端的 `presentation` 是页面和 ViewModel，这里的 `presentation` 是 Controller 和 DTO。

## 目录

- [四层](#四层)
- [聚合](#聚合)
- [端口](#端口)
- [本仓库里怎么落](#本仓库里怎么落)

## 四层

一个功能模块在 `src/features/<name>/` 下按层分目录。

| 层             | 放什么                                               | 不放什么                                |
| -------------- | ---------------------------------------------------- | --------------------------------------- |
| `domain`       | 实体、领域方法、端口                                 | Controller、Prisma、bcrypt、JWT         |
| `application`  | 用例。一次业务动作，例如登录、保存项目               | SQL、响应信封 `{ code, data, message }` |
| `infra`        | 端口的实现。访问数据库或算法库，并把记录收成领域对象 | 路由和 DTO                              |
| `presentation` | Controller、DTO                                      | 口令是否正确、项目归谁                  |

没有内容的层不建空目录。

用例是模块的业务。`SecurityApplication.login` 核对用户并签发凭证。Controller 只把 HTTP 入参交给用例。

## 聚合

服务端的 `Project` 是项目聚合的根。文件：`src/features/project/domain/entities/project.ts`。

| 方法或函数                            | 作用                                                         |
| ------------------------------------- | ------------------------------------------------------------ |
| `Project.create` / `Project.restore`  | 聚合的生命周期。新建记录 `ProjectCreatedEvent`               |
| `Project.rename`                      | 名称变化时更新 `updatedAt`，记录 `ProjectRenamedEvent`       |
| `Project.replaceDocument`             | 替换文档，记录 `ProjectDocumentReplacedEvent`                |
| `ProjectName.create`                  | 去掉首尾空白，非空                                           |
| `Document.create`                     | 图形 id 唯一                                                 |
| `ProjectSnapshotParser.toSaveCommand` | 收报文：路径 id 一致、`type` 判别、缺少文档按空文档          |
| `PrismaProjectRepository`             | 数据库行 <-> 聚合；版本冲突抛 `project.err_version_conflict` |

图形放在 `Document.shapes`。线段是 `LineShape`，矩形是 `RectShape`。外部通过 `ProjectSnapshotParser` 提交整份文档，不单独改某一条图形。

落笔长短、撤销和重做在前端的 `Project` 上。保存到这里时，那些栈不在报文里。

安全模块的领域对象是 `User`。`passwordHash` 只留在实体和数据库。`UserProfileReadModel.fromEntity` 得到 `{ id, username, roles }`。用户名由 `Username.create` 校验，密码由 `PasswordPolicy` 校验，用户由 `User.register` 创建，`SecurityApplication.register` 只编排。

`Actor` 在 `src/shared/contracts`，`DomainError` 在 `src/shared/domain`。它们供多个模块使用，不属于 `User` 或 `Project`。

## 端口

`domain` 里的端口是抽象类。方法名只表达业务。

`IUserRepository` 声明 `findByUsername`、`findById`、`save`。`PasswordHasher` 声明 `hash`、`verify`。`TokenIssuer` 声明 `issue`。用例依赖这三者，不知道 bcrypt 和 JWT。

`IProjectRepository` 声明 `list`、`get`、`save`。`list` 接收 `ownerId`。实现是 `PrismaProjectRepository`。

## 本仓库里怎么落

登录：

```text
presentation/auth_controller.ts          接收 LoginDto，调用 login
application/security_application.ts      查找用户，核对口令，签发凭证
domain/i_infra/repositories/i_user_repository.ts 声明 findByUsername，返回 User
domain/i_infra/ports/password_hasher.ts    声明 verify
domain/i_infra/ports/token_issuer.ts       声明 issue
infra/persistence/prisma_user_repository.ts
infra/crypto/bcrypt_password_hasher.ts
infra/auth/jwt_token_issuer.ts
```

保存项目：

```text
presentation/project_controller.ts       接收 SaveProjectDto，交给 parser
presentation/parsers/project_snapshot_parser.ts 校验路径 id，收成 SaveProjectCommand
application/project_application.ts       取聚合、访问策略、保存、发布事件
domain/entities/project.ts               rename / replaceDocument / markPersisted
domain/services/policies/project_access_policy.ts 判断所有者或 project:write
domain/i_infra/repositories/i_project_repository.ts 声明 list、get、save
infra/persistence/prisma_project_repository.ts 行 <-> 聚合，version 乐观锁
```

`PrismaService`、`CurrentUser`、`ResponseInterceptor` 属于 `src/app`，是全库能力，不是功能模块的领域规则。
