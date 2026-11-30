# 共享契约与内核

## 目录

- [功能定义](#功能定义)
- [使用示例](#使用示例)
- [时序](#时序)
  - [判断权限](#判断权限)

## 功能定义

领域公共类型给出全库共用的调用者和业务失败。它们不是某一个功能模块的实体。

| 入口                              | 文件                             | 定义                                              |
| --------------------------------- | -------------------------------- | ------------------------------------------------- |
| `Actor`                           | `src/shared/contracts/actor.ts`  | 当前调用者。持有 `id`、`username`、`roles`        |
| `Actor.hasPermission(permission)` | 同上                             | 角色包含 `admin` 或指定权限时返回真               |
| `AppError`                        | `src/shared/domain/app_error.ts` | 业务失败。带 HTTP 状态、文案 key 和可选 `details` |

`Actor` 由安全模块的守卫放进请求。功能模块不自己解析 `Authorization`。

## 使用示例

项目在读取时由 application 做访问判断，领域不依赖 `Actor`。文件：`src/features/project/application/project_application.ts`。

```ts
const project = await this.projectRepository.get(id);
if (
  !project ||
  !ProjectAccessPolicy.canRead(project, actor.id, actor.hasPermission('project:write'))
) {
  throw AppError.notFound('project.err_not_found');
}
```

注册时的规则失败同样使用 `AppError`。文件：`src/features/security/application/security_application.ts`。

```ts
if (input.password !== input.confirmPassword) {
  throw AppError.unprocessable('security.err_password_mismatch');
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

`AppError` 保存 `status`、`messageKey` 和可选 `details`。`AppExceptionFilter` 翻译 `messageKey` 并写出响应。没有错误枚举、错误目录或额外映射。

## AppError

用静态工厂表达状态，不把数字散落在业务代码里：

```ts
throw AppError.unprocessable('security.err_password_mismatch');
throw AppError.conflict('project.err_version_conflict');
throw AppError.notFound('project.err_not_found');
throw AppError.unauthorized('security.err_session_expired');
```

| 工厂            | HTTP | 场景                     |
| --------------- | ---- | ------------------------ |
| `badRequest`    | 400  | 请求结构/格式不合法      |
| `unauthorized`  | 401  | 未登录、凭证失效         |
| `forbidden`     | 403  | 已登录但没有权限         |
| `notFound`      | 404  | 资源不存在或不可见       |
| `conflict`      | 409  | 唯一键、乐观锁冲突       |
| `unprocessable` | 422  | 格式正确但业务语义不成立 |
| `internal`      | 500  | 已知服务端内部失败       |
| `unavailable`   | 503  | 服务暂不可用             |

`AppError` 只保存状态、文案 key 和可选 `details`。`AppExceptionFilter` 统一写出响应；没有错误枚举、错误目录或第二层映射。

未知异常返回 500；Nest `HttpException` 由同一个过滤器处理。
