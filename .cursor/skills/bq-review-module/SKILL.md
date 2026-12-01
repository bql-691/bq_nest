---
name: bq-review-module
description: 按功能模块文档、允许改动表和代码硬约束审核一次改动。在用户要求审核、复查或检查 AI 实现是否符合文档时使用。
---

# 审核一次改动

阅读用户写出路径的文档、`rules/bq-doc-driven.md`、`rules/bq-code-standards.md`、`rules/bq-tech-gates.md` 和 `git diff`。先写结论，再写必须修改的项。

```text
## 结论

可合入

## 必须修改

- 文件：src/features/security/application/security_application.ts
  违反：消息键
  依据：doc/项目文档/功能模块/安全模块/安全模块(security).md
```

结论只有「可合入」或「不可合入」。没有必须修改的项时，删去该节。

## 清单

- 时序图上的方法在代码中没有同名实现，或响应里的句子在用户请求里写出路径的文档和模块主文档中都没有原文或消息键。
- 同一次 diff 修改了另一个 `src/features/<目录>` 或另一篇正式文档，且用户的「允许跨模块」回复里没有写出该路径。
- `git diff` 中有路径不在 `rules/bq-doc-driven.md` 的允许表里，或实现一篇功能模块文档时修改了 `src/app/http/**`、`src/infra/prisma/**`、`src/app/auth/**`。
- 分层、`@Injectable()`、`{ provide, useClass }`、文案的 `zh_cn.ts` / `en_us.ts` 或 `.js` 后缀与 `rules/bq-code-standards.md` 不一致。
- 聚合根以外的代码直接修改聚合根内部的实体。
- 没有跑本次功能模块的单元测试。改动了控制器、过滤器或 `test/app.e2e-spec.ts` 时，没有跑 `npm run test:e2e`。
- 没有跑 `npm run check:size` / `npm run check:comments`，或新增文件继续扩大 `scripts/comment-baseline.json`。
- repository/writer 同时承担查询、映射、指标、投影、事务等多种职责，超过 `doc/框架/规范/代码边界/文件规模.md` 的阈值。
- 契约包继续把多个能力塞进单个静态文件，或新增公开类型没有中文注释。
- Infra 出现 `queries/mappers/projections/metrics` 目录，或出现 `*Query/*Mapper/*Projection/*Metrics/*Writer` 文件。
- Gateway/Repository 接口没有放在 `domain/i_infra`，或 Infra 反向依赖 application/presentation。

`doc/项目文档/代码撰写规范.md` 和本次文档都没有要求的空行、注释用词，不列为必须修改。文档原文与代码不一致时，列出原文和代码，询问「是否更新文档？」。用户回复「更新文档」之前，不改 `doc/`，也不改 `src/`。
