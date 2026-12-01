# 结构 infra

```text
infra/
  persistence/        # repository / gateway 实现
    *_convertor.ts    # PO/行对象与领域对象转换
  acl/
    parsers/
    formatters/
  workers/
    *_projector.ts     # outbox/事件投影调度和重建
    projections/
      *_projection.ts  # 单一读模型投影
  ports/
  telemetry/
  crypto/
  __tests__/
```

## 规则

- `infra` 实现 `domain/i_infra` 的接口，不写业务规则。
- `persistence` 放 repository 和 gateway 实现。
- `*_convertor.ts` 只做持久化对象/行对象与领域对象的转换，不写业务规则。
- `acl/parsers` 放外部格式到领域对象的转换。
- `acl/formatters` 放领域对象到外部格式的转换。
- `workers` 放异步任务、消费者、`*_projector.ts` 和 `projections/*_projection.ts`。
- `ports`、`telemetry`、`crypto` 按需建。
- `infra` 可以依赖本模块 `domain`、`shared`、`src/app/platform`。
- `infra` 不依赖 application、presentation 或其他 feature。
- 不建 `infra/queries`、`infra/mappers`、`infra/projections`、`infra/metrics`。
- Query、ReadModel 属于 application；Infra 只实现 Domain 定义的 Gateway/Repository。
- 投影是异步 worker：`infra/workers/<name>_projector.ts` + `infra/workers/projections/<kind>_projection.ts`。
- 同步投影必须写 ADR，不进入默认结构。
