# 校验与 DTO

## 固定

- 边界校验用 class-validator + class-transformer。
- DTO 只在 `presentation/dto`；`domain`、`application`、`infra` 不出现 `*Dto`。
- 全局 `ValidationPipe` 开启 `whitelist`，不开启 `forbidNonWhitelisted`。
- DTO 只做结构、类型、格式、范围校验；业务不变量放聚合/值对象。
- 一个 DTO 只服务一个入口；不复用领域实体当 DTO。

## 规则

- `@Body()` 必须是 DTO，不能是 `unknown`。
- 路径参数、查询参数也要 DTO 或显式校验，不能直接信任。
- DTO 的 `message` 使用 i18n key；不写中文/英文硬编码。
- 错误响应由 `AllExceptionsFilter` 统一；DTO 不组装 `{ code, message, data }`。
- 外部报文先收成 DTO，再由 Parser 收成 Command/Domain 对象。
- DTO 不 import domain 实体；Parser 负责转换。

## 检查

- `check:architecture`：`domain` 不 import class-validator/class-transformer。
- `check:architecture`：Controller 不允许 `@Body() ... unknown`。
- `check:naming`：`*Dto` 只在 `presentation/dto`。
