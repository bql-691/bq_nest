# 校验与 DTO

## 固定

- 边界校验用 **Zod 4**，由 Nest 12 的 `StandardSchemaValidationPipe` 执行。
- DTO 用 `z.object(...)` 声明，类型用 `z.infer<typeof XxxDto>` 推导。
- DTO 只在 `presentation/dto`；`domain`、`application`、`infra` 不出现 `*Dto`。
- 路由参数声明 schema：`@Body({ schema: LoginDto })`。
- DTO 只做结构、类型、格式、范围校验；业务不变量放聚合/值对象。
- 一个 DTO 只服务一个入口；不复用领域实体当 DTO。

## 规则

- `@Body()` 必须声明 schema，不能是 `unknown`。
- 路径参数、查询参数也要 schema 或显式校验，不能直接信任。
- Zod 的 `message` 使用 i18n key；不写中文/英文硬编码。
- 错误响应由 `AllExceptionsFilter` 统一；DTO 不组装 `{ code, message, data }`。
- 外部报文先收成 DTO，再由 Parser 收成 Command/Domain 对象。
- DTO 不 import domain 实体；Parser 负责转换。
- 不引入 `class-validator` / `class-transformer`，也不再用装饰器 DTO。

## 检查

- `check:architecture`：`domain` 不 import `zod`、class-validator/class-transformer。
- `check:architecture`：Controller 不允许 `@Body()` 的 `unknown`。
- `check:naming`：`*Dto` 只在 `presentation/dto`。
- `check:tech`：class-validator/class-transformer 在禁止清单。
