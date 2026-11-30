# 安全模块

## 目录

- [模块目录结构](#模块目录结构)
- [功能定义](#功能定义)
- [核心业务层](#核心业务层)
  - [AuthController](#authcontroller)
  - [AuthGuard 与 JwtPrincipalReader](#authguard-与-jwtprincipalreader)
- [核心模型](#核心模型)
- [核心业务](#核心业务)
  - [登录](#登录)
  - [鉴权](#鉴权)

## 模块目录结构

```text
src/features/security/
├── application/
│   ├── commands/
│   │   ├── login_command.ts
│   │   ├── logout_command.ts
│   │   ├── refresh_token_command.ts
│   │   └── register_user_command.ts
│   ├── queries/
│   │   └── get_user_profile_query.ts
│   ├── read_models/
│   │   └── user_profile_read_model.ts
│   ├── results/
│   │   └── login_result.ts
│   ├── security_application.ts
│   └── __tests__/
│       └── security_application.test.ts
├── domain/
│   ├── entities/
│   │   ├── refresh_token.ts
│   │   └── user.ts
│   ├── events/
│   │   └── user_registered_event.ts
│   ├── values/
│   │   ├── password_hash.ts
│   │   ├── roles.ts
│   │   └── username.ts
│   ├── services/
│   │   └── policies/
│   │       └── password_policy.ts
│   ├── i_infra/
│   │   ├── ports/
│   │   │   ├── i_password_hasher.ts
│   │   │   └── i_token_issuer.ts
│   │   └── repositories/
│   │       ├── i_refresh_token_repository.ts
│   │       └── i_user_repository.ts
│   └── __tests__/
├── infra/
│   ├── auth/
│   │   ├── jwt_principal_reader.ts
│   │   └── jwt_token_issuer.ts
│   ├── crypto/
│   │   └── argon2_password_hasher.ts
│   └── persistence/
│       ├── prisma_refresh_token_repository.ts
│       └── prisma_user_repository.ts
├── i18n/
│   ├── en_us.ts
│   ├── index.ts
│   └── zh_cn.ts
├── presentation/
│   ├── auth_controller.ts
│   └── dto/
│       ├── login_dto.ts
│       ├── refresh_token_dto.ts
│       └── register_dto.ts
└── security_module.ts
```

`security_module.ts` 导入 `InfraModule` 取得 `IEventBus`，把 `IUserRepository`、`IRefreshTokenRepository`、`IPasswordHasher`、`ITokenIssuer` 绑到 Prisma、Argon2id 和 JWT 实现，并把 `PRINCIPAL_READER` 绑到 `JwtPrincipalReader`。模块只导出 `PRINCIPAL_READER`。

`AuthGuard` 在 `src/app/auth`，由 `AppModule` 注册为 `APP_GUARD`。它只依赖 `IPrincipalReader`，不知道 JWT 和用户仓储。

## 功能定义

安全模块提供身份用例，并校验后续请求的访问凭证。

- `register(command)`：校验用户名、密码和确认密码，保存一个角色为 `user` 的用户，并发布 `UserRegisteredEvent`。
- `login(command)`：核对口令，签发 access/refresh 凭证，保存 refresh 记录，返回 `LoginResult`。
- `refresh(command)`：校验 refresh token，轮换 refresh，返回新的 `LoginResult`。
- `logout(command)`：撤销 refresh token；重复调用不报错。
- `me(query)`：按 `query.actorId` 读取当前用户的公开资料。

这些方法在 `SecurityApplication`。用户名去掉首尾空白后不少于 3 个字符，密码不少于 6 个字符，注册时两次密码相同。用户名已存在时返回 409。登录失败返回 401。消息键是 `security.err_invalid_credentials`。没有 `Accept-Language` 时，响应里的消息是「用户名或密码错误」。

## 核心业务层

### AuthController

身份接口。文件：`src/features/security/presentation/auth_controller.ts`。路由前缀是 `auth`。

| 方法                                              | 说明                                             |
| ------------------------------------------------- | ------------------------------------------------ |
| `register(dto: RegisterPayload): Promise<void>`   | `POST /auth/register`。公开。HTTP 状态固定为 200 |
| `login(dto: LoginPayload)`                        | `POST /auth/login`。公开。HTTP 状态固定为 200    |
| `refresh(dto: RefreshTokenPayload)`               | `POST /auth/refresh`。公开。轮换 refresh         |
| `logout(dto: RefreshTokenPayload): Promise<void>` | `POST /auth/logout`。公开。撤销 refresh          |
| `me(actor: Actor)`                                | `GET /auth/me`。需要凭证                         |

`LoginDto`、`RegisterDto`、`RefreshTokenDto` 都是 Zod schema。`LoginDto` 要求 `username`、`password`；`RegisterDto` 再增加 `confirmPassword`；`RefreshTokenDto` 只要求 `refreshToken`。Controller 用 `@Body({ schema })` 声明，类型由 `z.infer` 推导。用户名在 schema 里去掉首尾空白。两次密码是否相同由用例判断。

### AuthGuard 与 JwtPrincipalReader

`AuthGuard` 是全局守卫。文件：`src/app/auth/auth_guard.ts`。

| 方法                                     | 说明                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `canActivate(context): Promise<boolean>` | 公开路由直接放行。否则调用 `IPrincipalReader.resolve` 写入 `request.user` |

`JwtPrincipalReader` 是 security 的实现。文件：`src/features/security/infra/auth/jwt_principal_reader.ts`。

| 方法                               | 说明                                               |
| ---------------------------------- | -------------------------------------------------- |
| `resolve(request): Promise<Actor>` | 校验 `Authorization: Bearer`，查用户，返回 `Actor` |

只接受 `typ=access` 的 token；凭证缺失、签名无效、`iss`/`aud`/`alg` 不匹配或用户已不存在时抛出 `AppError.unauthorized('security.err_unauthenticated')`。

## 刷新与登出

```mermaid
sequenceDiagram
  participant AuthController
  participant SecurityApplication
  participant ITokenIssuer
  participant IRefreshTokenRepository

  AuthController->>SecurityApplication: refresh(RefreshTokenCommand)
  SecurityApplication->>ITokenIssuer: verifyRefresh(token)
  SecurityApplication->>IRefreshTokenRepository: findById(jti)
  SecurityApplication->>IRefreshTokenRepository: revoke(old, new)
  SecurityApplication->>ITokenIssuer: issue(user)
  SecurityApplication->>IRefreshTokenRepository: save(new)
```

刷新时先校验 refresh token 的签名、`iss`/`aud`/`alg` 和 `typ`，再按 `jti` 查记录，确认未撤销且未过期。轮换只允许成功一次；旧 token 被撤销后再次使用返回 401。登出只撤销 refresh 记录，access token 到期自然失效。

## 核心模型

| 类型                      | 文件                                                                              | 定义                                                                        |
| ------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `User`                    | `src/features/security/domain/entities/user.ts`                                   | 用户聚合根。持有 `id`、`Username`、`PasswordHash`、`Roles`                  |
| `Username`                | `src/features/security/domain/values/username.ts`                                 | 去掉首尾空白，至少 3 个字符                                                 |
| `PasswordHash`            | `src/features/security/domain/values/password_hash.ts`                            | 非空；不打印、不序列化                                                      |
| `Roles`                   | `src/features/security/domain/values/roles.ts`                                    | 至少一个角色；`admin` 拥有全部权限                                          |
| `PasswordPolicy`          | `src/features/security/domain/services/policies/password_policy.ts`               | 密码至少 6 个字符                                                           |
| `UserProfileReadModel`    | `src/features/security/application/read_models/user_profile_read_model.ts`        | 对外的用户。只有 `id`、`username`、`roles`                                  |
| `IUserRepository`         | `src/features/security/domain/i_infra/repositories/i_user_repository.ts`          | `findByUsername`、`findById`、`save`                                        |
| `IPasswordHasher`         | `src/features/security/domain/i_infra/ports/i_password_hasher.ts`                 | `hash`、`verify`                                                            |
| `ITokenIssuer`            | `src/features/security/domain/i_infra/ports/i_token_issuer.ts`                    | `issue(user)` 返回 access/refresh；`verifyRefresh(token)` 返回 `sub`、`jti` |
| `RefreshToken`            | `src/features/security/domain/entities/refresh_token.ts`                          | refresh 记录：`id`、`userId`、`expiresAt`、`revokedAt`                      |
| `IRefreshTokenRepository` | `src/features/security/domain/i_infra/repositories/i_refresh_token_repository.ts` | `save`、`findById`、`revoke`、`revokeAllForUser`                            |
| `LoginResult`             | `src/features/security/application/results/login_result.ts`                       | `{ accessToken, refreshToken, user: UserProfileReadModel }`                 |

```mermaid
classDiagram
  class User {
    id
    usernameValue
    passwordHashValue
    rolesValue
    hasPermission(permission)
    register(input)
    restore(input)
  }
  class Username {
    value
    create(raw)
  }
  class PasswordHash {
    value
    create(raw)
  }
  class Roles {
    values
    hasPermission(permission)
  }
  class UserProfileReadModel {
    id
    username
    roles
    fromEntity(user)
  }
  User --> Username
  User --> PasswordHash
  User --> Roles
  User --> UserProfileReadModel
```

`User.register` 接收已经校验过的 `Username`、`PasswordHash`、`Roles`，并记录 `UserRegisteredEvent`。`User.restore` 从数据库值恢复，不重复校验。`UserProfileReadModel.fromEntity` 去掉 `passwordHash`。`Roles.toPermissions` 把 `admin` 映射成 `*`，其他角色原样成为权限。`Actor.hasPermission` 只查 permissions。

登录成功的结果是 `LoginResult`：`accessToken`、`refreshToken` 和 `user`。`user` 的类型是 `UserProfileReadModel`，不是实体。

## 核心业务

### 登录

```mermaid
sequenceDiagram
  participant AuthController
  participant SecurityApplication
  participant IUserRepository
  participant IPasswordHasher
  participant ITokenIssuer
  participant UserProfileReadModel

  AuthController->>SecurityApplication: login(LoginCommand)
  SecurityApplication->>IUserRepository: findByUsername
  SecurityApplication->>IPasswordHasher: verify
  SecurityApplication->>ITokenIssuer: issue
  SecurityApplication->>UserProfileReadModel: fromEntity(user)
```

`AuthController.login` 把 Zod `LoginDto` 收成 `LoginCommand`。用例按去掉空白后的用户名查找用户，再用 Argon2id `IPasswordHasher.verify` 核对 `user.passwordHashValue.value`。用户不存在或口令不对时抛出 `AppError.unauthorized('security.err_invalid_credentials')`。通过对后，`ITokenIssuer.issue` 签发 access/refresh，保存 `RefreshToken` 记录，`UserProfileReadModel.fromEntity` 形成 `user`。

`JwtTokenIssuer` 把 `sub`、`username`、`roles`、`typ=access` 写入 access token，把 `sub`、`typ=refresh`、`jti` 写入 refresh token。`sub` 是用户 `id`，`jti` 对应 `RefreshToken.id`。签发和校验都带 `iss`、`aud`、`alg`。

`register` 先用 `Username.create` 校验用户名，再 `PasswordPolicy.assertValid`，再 `findByUsername` 查重。通过后 Argon2id `IPasswordHasher.hash`，用 `User.register` 创建聚合，`IUserRepository.save` 后把 `pullEvents` 交给 `IEventBus`。`me` 用 `findById`。用户已经不存在时抛出 401，消息是「登录已失效」。

### 鉴权

```mermaid
sequenceDiagram
  participant AuthGuard
  participant JwtPrincipalReader
  participant IUserRepository
  participant Actor

  AuthGuard->>JwtPrincipalReader: resolve(request)
  JwtPrincipalReader->>IUserRepository: findById
  JwtPrincipalReader->>Actor: new Actor(...)
  AuthGuard->>AuthGuard: request.user = actor
```

路由标了 `@Public()` 时，`AuthGuard.canActivate` 返回真，不读取凭证。其余路由交给 `JwtPrincipalReader`：要求 `Authorization` 以 `Bearer ` 开头，校验签名后用 `payload.sub` 调用 `findById`。用户存在时，用其 `id`、`username`、`roles` 和 `Roles.toPermissions()` 构造 `Actor`。

控制器再用 [认证](<../../基础应用/认证(auth).md>) 的 `CurrentUser` 取出这个 `Actor`。
