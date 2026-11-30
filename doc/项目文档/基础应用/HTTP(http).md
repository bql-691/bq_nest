# HTTP

## 功能定义

HTTP 把 Nest 应用收成统一响应：

- 成功：`{ code: 200, message, data }`
- 失败：`{ code, message, data: null }`，可选 `details`

`code` 是 HTTP 状态；`message` 按 `Accept-Language` 翻译。

| 入口                  | 文件                                   | 定义                                                         |
| --------------------- | -------------------------------------- | ------------------------------------------------------------ |
| `configureApp(app)`   | `src/app/bootstrap/configure_app.ts`   | 打开 helmet、CORS、Swagger、Zod 校验，注册过滤器和响应拦截器 |
| `ResponseInterceptor` | `src/app/http/response_interceptor.ts` | 把控制器返回值包进 `code`、`message`、`data`                 |
| `AppExceptionFilter`  | `src/app/http/app_exception_filter.ts` | 处理 `AppError`、Nest `HttpException` 和未知异常             |

`configureApp` 使用 `StandardSchemaValidationPipe` 执行 Zod schema。Zod 默认去掉未声明的字段；校验失败由 `BadRequestException` 交给 `AppExceptionFilter`。

CORS 读取 `CORS_ORIGIN`。多个来源用逗号分隔。`helmet` 先挂安全头。Swagger 在 `/docs`、`/docs/zh`、`/docs/en` 输出对应语言的操作说明。

`ResponseInterceptor` 若发现返回值已经带有数字 `code` 和 `data`，就原样送出。成功报文的 `message` 用 `common.ok`，按 `Accept-Language` 输出「成功」或「OK」。

## 使用示例

`main.ts` 在监听之前调用一次：

```ts
const app = await NestFactory.create(AppModule);
configureApp(app);
```

用例抛出的 `AppError` 不在控制器里捕获。文件：`src/features/security/application/security_application.ts`。

```ts
if (!user || !matched) {
  throw AppError.unauthorized('security.err_invalid_credentials');
}
```

没有 `Accept-Language` 时，过滤器把它写成：

```json
{
  "code": 401,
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
  participant AppExceptionFilter

  UseCase->>AppExceptionFilter: AppError(status, messageKey)
  AppExceptionFilter->>AppExceptionFilter: translate + write
```

`AppError` 直接带状态和文案 key。`AppExceptionFilter` 翻译后写成 `{ code, message, data }`；`details` 存在时附加。Nest `HttpException` 和未知异常也由同一个过滤器处理。默认语言是中文。
