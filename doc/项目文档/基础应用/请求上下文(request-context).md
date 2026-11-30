# 请求上下文

## 功能定义

用 `nestjs-cls` 保存一次请求的上下文，避免把 `requestId`、语言、`Actor` 逐层传参，也不使用 `Scope.REQUEST`。

| 入口                    | 文件                                         | 定义                                                |
| ----------------------- | -------------------------------------------- | --------------------------------------------------- |
| `ClsModule`             | `src/app/app_module.ts`                      | 挂载 middleware，生成 requestId，写入语言和开始时间 |
| `RequestContextModule`  | `src/app/context/request_context_module.ts`  | 全局提供 `RequestContextService`                    |
| `RequestContextService` | `src/app/context/request_context_service.ts` | 读取 `requestId`、`language`、`actor`、`startedAt`  |
| `AuthGuard`             | `src/app/auth/auth_guard.ts`                 | 认证通过后把 `Actor` 写入上下文                     |

## 字段

| 字段        | 来源                         |
| ----------- | ---------------------------- |
| `requestId` | `nestjs-cls` 的 `generateId` |
| `language`  | `Accept-Language`            |
| `actor`     | `AuthGuard`                  |
| `startedAt` | middleware 初始化时间        |

`X-Request-Id` 响应头来自同一个 `requestId`。

## 使用

```ts
@Injectable()
export class SomeService {
  constructor(private readonly requestContext: RequestContextService) {}

  doSomething(): void {
    const requestId = this.requestContext.requestId;
    const language = this.requestContext.language;
    const actor = this.requestContext.actor;
  }
}
```

## 规则

- 业务代码需要请求信息时注入 `RequestContextService`，不要注入 `REQUEST`。
- 不把 requestId、actor 放进全局可变变量。
- 不把上下文当业务状态；业务状态仍放聚合、应用读模型或数据库。
- 需要事务传播时再加 `nestjs-cls` 的 transactional 能力，不在当前阶段默认启用。
