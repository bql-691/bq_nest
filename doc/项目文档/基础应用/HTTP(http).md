# HTTP

## 目录

- [功能定义](#功能定义)
- [使用示例](#使用示例)
- [时序](#时序)
  - [成功响应](#成功响应)

## 功能定义

HTTP 把 Nest 应用收成前端认得的响应：

- 成功：`{ code: 200, message, data }`
- 失败：`{ code, error, message, data: null }`，可选 `details`

`code` 是 HTTP 状态；`error` 是稳定的机器码；`message` 按 `Accept-Language` 翻译。

| 入口                      | 文件                                        | 定义                                                         |
| ------------------------- | ------------------------------------------- | ------------------------------------------------------------ |
| `configureApp(app)`       | `src/app/http/configure_app.ts`             | 打开 helmet、CORS、Swagger、Zod 校验，注册过滤器和响应拦截器 |
| `ResponseInterceptor`     | `src/app/http/response_interceptor.ts`      | 把控制器返回值包进 `code`、`message`、`data`                 |
| `BusinessExceptionFilter` | `src/app/http/business_exception_filter.ts` | 处理 `BusinessError`，查业务错误目录得到 4xx 和文案          |
| `SystemExceptionFilter`   | `src/app/http/system_exception_filter.ts`   | 处理 `SystemError`，输出 5xx 并记日志                        |
| `HttpExceptionFilter`     | `src/app/http/http_exception_filter.ts`     | 处理 Nest `HttpException`，包括 Zod 校验、404、429           |
| `UnknownExceptionFilter`  | `src/app/http/unknown_exception_filter.ts`  | 兜底未知异常，返回 500，不泄露堆栈                           |

`configureApp` 使用 `StandardSchemaValidationPipe` 执行 Zod schema。Zod 默认去掉未声明的字段；校验失败由 `BadRequestException` 交给 `HttpExceptionFilter`。

CORS 读取 `CORS_ORIGIN`。多个来源用逗号分隔。`helmet` 先挂安全头。Swagger 在 `/docs`、`/docs/zh`、`/docs/en` 输出对应语言的操作说明。

`ResponseInterceptor` 若发现返回值已经带有数字 `code` 和 `data`，就原样送出。成功报文的 `message` 用 `common.ok`，按 `Accept-Language` 输出「成功」或「OK」。

## 使用示例

`main.ts` 在监听之前调用一次：

```ts
const app = await NestFactory.create(AppModule);
configureApp(app);
```

用例抛出的 `BusinessError` 不在控制器里捕获。文件：`src/features/security/application/security_application.ts`。

```ts
if (!user || !matched) {
  throw new BusinessError(BusinessErrorEnum.SecurityInvalidCredentials);
}
```

没有 `Accept-Language` 时，`BusinessExceptionFilter` 把它写成：

```json
{
  "code": 401,
  "error": "security.invalid_credentials",
  "message": "用户名或密码错误",
  "data": null
}
```

## 时序

### 成功响应

```mermaid
sequenceDiagram
  participant configureApp
  participant ResponseInterceptor

  configureApp->>ResponseInterceptor: intercept
  ResponseInterceptor->>ResponseInterceptor: code / message / data
```

控制器返回业务数据后，`ResponseInterceptor` 包成 `{ code: 200, message, data }`，`message` 按请求语言取 `common.ok`。`data` 为空时写成 `null`。

### 失败响应

```mermaid
sequenceDiagram
  participant UseCase
  participant BusinessExceptionFilter
  participant BusinessErrorCatalog

  UseCase->>BusinessExceptionFilter: BusinessError(code)
  BusinessExceptionFilter->>BusinessErrorCatalog: code -> status + messageKey
  BusinessExceptionFilter->>BusinessExceptionFilter: translate + write
```

- `BusinessError`：业务规则失败，目录给出 422 / 409 / 401 / 404。
- `SystemError`：系统失败，目录给出 500 / 502 / 503 / 504。
- `HttpException`：传输层错误；消息是文案 key 时逐段翻译，否则用 `httpErrorCatalog` 的 `common.http_*`。
- 未知异常：`UnknownExceptionFilter` 记日志并返回 500，`error: 'system.internal'`。

Zod 校验失败的多条消息用 `'; '` 接成一条，再逐段翻译。默认语言是中文。
