# 共享契约与内核

## 目录

- [功能定义](#功能定义)
- [使用示例](#使用示例)
- [时序](#时序)
  - [判断权限](#判断权限)

## 功能定义

领域公共类型给出全库共用的调用者和业务失败。它们不是某一个功能模块的实体。

| 入口                              | 文件                                  | 定义                                                    |
| --------------------------------- | ------------------------------------- | ------------------------------------------------------- |
| `Actor`                           | `src/shared/contracts/actor.ts`       | 当前调用者。持有 `id`、`username`、`roles`              |
| `Actor.hasPermission(permission)` | 同上                                  | 角色包含 `admin` 或指定权限时返回真                     |
| `BusinessError`                   | `src/shared/domain/business_error.ts` | 业务失败。只带稳定 `code` 和可选 `details`，不知道 HTTP |
| `SystemError`                     | `src/shared/domain/system_error.ts`   | 系统失败。只带稳定 `code` 和可选 `details`，不知道 HTTP |

`Actor` 由安全模块的守卫放进请求。功能模块不自己解析 `Authorization`。

## 使用示例

项目在读取时由 application 做访问判断，领域不依赖 `Actor`。文件：`src/features/project/application/project_application.ts`。

```ts
const project = await this.projectRepository.get(id);
if (
  !project ||
  !ProjectAccessPolicy.canRead(project, actor.id, actor.hasPermission('project:write'))
) {
  throw new BusinessError(BusinessErrorEnum.ProjectNotFound);
}
```

注册时的规则失败同样使用 `BusinessError`。文件：`src/features/security/application/security_application.ts`。

```ts
if (input.password !== input.confirmPassword) {
  throw new BusinessError(BusinessErrorEnum.SecurityPasswordMismatch);
}
```

## 时序

### 判断权限

```mermaid
sequenceDiagram
  participant Actor

  Actor->>Actor: hasPermission(permission)
```

`hasPermission` 查看 `permissions`。`Roles.toPermissions` 把 `admin` 映射成 `*`，其他角色原样写入；`Actor.hasPermission` 只做集合判断。项目模块用 `project:write` 作为打开他人项目的权限。没有这个权限、也不是所有者时，由 application 的 `ProjectAccessPolicy` 判定为不可读，并抛出 404。

`BusinessError` 只保存稳定 `code` 和可选 `details`。业务错误目录 `src/app/http/business_error_catalog.ts` 决定 HTTP 状态和文案 key；`BusinessExceptionFilter` 翻译并写出响应。领域层不 import `@nestjs/common`、`HttpStatus` 或目录。

## 业务错误目录

| `BusinessErrorEnum`          | 稳定 code                      | HTTP | 典型场景             |
| ---------------------------- | ------------------------------ | ---- | -------------------- |
| `SecurityUsernameTooShort`   | `security.username_too_short`  | 422  | 用户名不满足业务规则 |
| `SecurityPasswordTooShort`   | `security.password_too_short`  | 422  | 密码不满足业务规则   |
| `SecurityPasswordMismatch`   | `security.password_mismatch`   | 422  | 两次密码不一致       |
| `SecurityUsernameExists`     | `security.username_exists`     | 409  | 用户名唯一键冲突     |
| `SecurityInvalidCredentials` | `security.invalid_credentials` | 401  | 登录凭证错误         |
| `SecurityUnauthenticated`    | `security.unauthenticated`     | 401  | 未登录               |
| `SecuritySessionExpired`     | `security.session_expired`     | 401  | 凭证或会话失效       |
| `SecurityRoleEmpty`          | `security.role_empty`          | 422  | 角色为空             |
| `ProjectNotFound`            | `project.not_found`            | 404  | 项目不存在或不可见   |
| `ProjectInvalid`             | `project.invalid`              | 422  | 项目数据语义无效     |
| `ProjectNameEmpty`           | `project.name_empty`           | 422  | 项目名称为空         |
| `ProjectShapeDuplicate`      | `project.shape_duplicate`      | 422  | 图形 id 重复         |
| `ProjectVersionConflict`     | `project.version_conflict`     | 409  | 乐观锁版本冲突       |

`422` 表示请求格式正确，但业务语义不成立；`409` 表示与当前状态冲突；`401` 表示未认证；`404` 表示资源不存在或按业务约定隐藏。

## 系统错误与 HTTP 错误

- `SystemErrorEnum`：`Internal` 500、`DependencyFailed` 502、`Unavailable` 503、`DependencyTimeout` 504。由 application/infra 适配器抛出。
- `HttpErrorEnum` 不单独建类；Nest 的 `HttpException` 是传输层错误，由 `HttpExceptionFilter` 用 `httpErrorCatalog` 映射稳定 `error` 码和文案。
- `UnknownExceptionFilter` 兜底 500，不把未知异常误当成业务错误。

错误响应统一为：

```json
{
  "code": 422,
  "error": "project.invalid",
  "message": "项目数据无效",
  "data": null,
  "details": { "field": "name" }
}
```

`code` 是 HTTP 状态；`error` 是稳定的机器码；`message` 按 `Accept-Language` 翻译；`details` 可选。
