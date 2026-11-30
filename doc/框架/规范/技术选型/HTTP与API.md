# HTTP 与 API

## 固定

- NestJS + `@nestjs/platform-express`。
- REST + JSON；请求/响应契约由 DTO 和 ReadModel 表达。
- 全局 `StandardSchemaValidationPipe`；路由参数用 `@Body({ schema })` 声明 Zod schema。
- 成功响应 `{ code: 200, message, data }`；`message` 按 `Accept-Language` 翻译。失败 `code` 与 HTTP 状态一致，`error` 是稳定机器码，`data: null`。
- 错误由 `BusinessExceptionFilter`、`SystemExceptionFilter`、`HttpExceptionFilter`、`UnknownExceptionFilter` 分层写出；Controller 不组装错误信封。
- 安全头由 helmet 统一挂载；CORS 用 `CORS_ORIGIN` 白名单。
- OpenAPI 由 `@nestjs/swagger` 生成，挂 `/docs`；健康检查用 `@nestjs/terminus` 的 `/health/live`、`/health/ready`。

## 规则

- Controller 只做路由、DTO 接收、调用 application、返回 ReadModel/Result。
- 业务规则、权限判断、事务不在 Controller。
- `@Body()` 必须声明 schema，不能是 `unknown`。
- 不用 `@Res()` 直接写响应，除非流式/文件下载；普通接口用返回值 + Interceptor。
- 公开路由加 `@Public()`；需要调用者的路由用 `@CurrentUser()` 取 `Actor`。
- 不新增 GraphQL、WebSocket、gRPC 入口；需要时走技术选型门禁。
- 不启用 Fastify adapter；需要时走技术选型门禁。

## 按需

- OpenAPI 已默认接入；Controller 补 `@ApiTags`、`@ApiOperation`、`@ApiBearerAuth`，只描述公开契约。
- 文件上传：`@nestjs/platform-express` 的 multer，限制大小和类型。
- 版本化：只在有外部消费者时加 `/v1`，由项目契约决定。
- 限流：见 [安全与限流](安全与限流.md)。
