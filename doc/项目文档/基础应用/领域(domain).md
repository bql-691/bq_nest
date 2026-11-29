# 共享契约与内核

## 目录

- [功能定义](#功能定义)
- [使用示例](#使用示例)
- [时序](#时序)
  - [判断权限](#判断权限)

## 功能定义

领域公共类型给出全库共用的调用者和业务失败。它们不是某一个功能模块的实体。

| 入口                              | 文件                                | 定义                                                      |
| --------------------------------- | ----------------------------------- | --------------------------------------------------------- |
| `Actor`                           | `src/shared/contracts/actor.ts`     | 当前调用者。持有 `id`、`username`、`roles`                |
| `Actor.hasPermission(permission)` | 同上                                | 角色包含 `admin` 或指定权限时返回真                       |
| `DomainError`                     | `src/shared/domain/domain_error.ts` | 带 `kind` 和文案键的业务失败；HTTP 状态由 `app/http` 映射 |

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

`DomainError` 只保存 `kind`、`messageKey` 和可选 `details`。`AllExceptionsFilter` 用 `statusByDomainErrorKind` 映射 HTTP 状态，并翻译 `messageKey`。
