# 共享契约与内核

## 目录

- [功能定义](#功能定义)
- [使用示例](#使用示例)
- [时序](#时序)
  - [判断权限](#判断权限)

## 功能定义

领域公共类型给出全库共用的调用者和业务失败。它们不是某一个功能模块的实体。

| 入口                              | 文件                                | 定义                                                                 |
| --------------------------------- | ----------------------------------- | -------------------------------------------------------------------- |
| `Actor`                           | `src/shared/contracts/actor.ts`     | 当前调用者。持有 `id`、`username`、`roles`                           |
| `Actor.hasPermission(permission)` | 同上                                | 角色包含 `admin` 或指定权限时返回真                                  |
| `DomainError`                     | `src/shared/domain/domain_error.ts` | 带 `DomainErrorEnum` 和文案键的业务失败；HTTP 状态由 `app/http` 映射 |

`Actor` 由安全模块的守卫放进请求。功能模块不自己解析 `Authorization`。

## 使用示例

项目在读取时由 application 做访问判断，领域不依赖 `Actor`。文件：`src/features/project/application/project_application.ts`。

```ts
const project = await this.projectRepository.get(id);
if (
  !project ||
  !ProjectAccessPolicy.canRead(project, actor.id, actor.hasPermission('project:write'))
) {
  throw new DomainError('not_found', 'project.err_not_found');
}
```

注册时的规则失败同样使用 `DomainError`。文件：`src/features/security/application/security_application.ts`。

```ts
if (input.password !== input.confirmPassword) {
  throw new DomainError('validation', 'security.err_password_mismatch');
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

`DomainError` 只保存 `DomainErrorEnum`、`messageKey` 和可选 `details`。`AllExceptionsFilter` 用 `httpStatusByDomainErrorEnum` 映射 HTTP 状态，并翻译 `messageKey`；`details` 存在时原样附加到错误响应。

## DomainErrorEnum 与 HTTP 状态

| `DomainErrorEnum`                      | HTTP | 典型场景                                   |
| -------------------------------------- | ---- | ------------------------------------------ |
| `DomainErrorEnum.Validation`           | 400  | 报文格式、值对象、命令参数不合法           |
| `DomainErrorEnum.Unauthenticated`      | 401  | 未登录、token 无效或过期                   |
| `DomainErrorEnum.Forbidden`            | 403  | 已登录但没有权限                           |
| `DomainErrorEnum.NotFound`             | 404  | 资源不存在；或按业务约定隐藏存在性         |
| `DomainErrorEnum.MethodNotAllowed`     | 405  | 资源存在但不支持该动作                     |
| `DomainErrorEnum.NotAcceptable`        | 406  | 无法满足请求的响应格式                     |
| `DomainErrorEnum.RequestTimeout`       | 408  | 请求在服务端超时                           |
| `DomainErrorEnum.Conflict`             | 409  | 唯一键冲突、乐观锁版本冲突                 |
| `DomainErrorEnum.Gone`                 | 410  | 资源已永久删除                             |
| `DomainErrorEnum.PreconditionFailed`   | 412  | `If-Match` 等前置条件不满足                |
| `DomainErrorEnum.PayloadTooLarge`      | 413  | 上传或请求体超过限制                       |
| `DomainErrorEnum.UnsupportedMediaType` | 415  | 不支持的 Content-Type                      |
| `DomainErrorEnum.Unprocessable`        | 422  | 格式正确但业务语义无法处理                 |
| `DomainErrorEnum.Locked`               | 423  | 资源或账号被锁定                           |
| `DomainErrorEnum.RateLimited`          | 429  | 触发限流                                   |
| `DomainErrorEnum.Internal`             | 500  | 已知的服务端内部失败；未知异常由过滤器兜底 |
| `DomainErrorEnum.DependencyFailed`     | 502  | 上游依赖返回失败                           |
| `DomainErrorEnum.Unavailable`          | 503  | 服务或依赖暂不可用                         |
| `DomainErrorEnum.DependencyTimeout`    | 504  | 上游依赖超时                               |

`DomainErrorEnum.Validation` 用于“输入不合法”；`DomainErrorEnum.Unprocessable` 用于“输入合法但当前状态不能执行”。`DomainErrorEnum.Internal`、`DomainErrorEnum.DependencyFailed`、`DomainErrorEnum.Unavailable`、`DomainErrorEnum.DependencyTimeout` 主要由 application/infra 适配器使用，领域规则优先用前 15 个枚举成员。
