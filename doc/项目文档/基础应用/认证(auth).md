# 认证

## 目录

- [功能定义](#功能定义)
- [使用示例](#使用示例)
- [时序](#时序)
  - [取出调用者](#取出调用者)

## 功能定义

认证入口标记哪些路由不校验凭证，并在守卫放行后取出当前 `Actor`。凭证是否有效由 `src/app/auth` 的 `AuthGuard` 和 security 的 `JwtPrincipalReader` 决定，不在本目录。

| 入口            | 文件                                     | 定义                                                                                                        |
| --------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `Public()`      | `src/app/auth/public_decorator.ts`       | 给路由写入 `IS_PUBLIC`。守卫见到后直接放行                                                                  |
| `CurrentUser()` | `src/app/auth/current_user_decorator.ts` | 从 `request.user` 取出 `Actor`。没有调用者时抛出 `BusinessError(BusinessErrorEnum.SecurityUnauthenticated)` |

## 使用示例

注册、登录、刷新、登出是公开路由。文件：`src/features/security/presentation/auth_controller.ts`。

```ts
@Public()
@Post('login')
@HttpCode(HttpStatus.OK)
login(@Body({ schema: LoginDto }) dto: z.infer<typeof LoginDto>) {
  return this.securityApplication.login(new LoginCommand(dto.username, dto.password));
}
```

需要调用者的路由使用参数装饰器。文件：`src/features/project/presentation/project_controller.ts`。

```ts
@Get()
list(@CurrentUser() actor: Actor) {
  return this.application.list(actor);
}
```

`GET /health/live` 和 `GET /health/ready` 同样标了 `@Public()`。文件：`src/app/health/health_controller.ts`。

## 时序

### 取出调用者

```mermaid
sequenceDiagram
  participant CurrentUser
  participant Actor

  CurrentUser->>Actor: request.user
```

`CurrentUser` 读取本次请求上的 `request.user`。它已经是 `Actor` 时，把这个对象交给控制器参数。请求上没有 `user` 时抛出 `BusinessError(BusinessErrorEnum.SecurityUnauthenticated)`，过滤器映射为 401，消息是「未登录」。

`Public` 只写入元数据 `IS_PUBLIC`，不读取凭证。`AuthGuard` 识别这个标记，并把凭证解析交给 `JwtPrincipalReader`。access token 只用于 Bearer；refresh token 只用于 `/auth/refresh` 和 `/auth/logout`。详见 [安全模块](<../功能模块/安全模块/安全模块(security).md>)。
