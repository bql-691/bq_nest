---
name: bq-tech-select
description: 为 bq_nest 选择或审查后端库（JWT、数据库、Redis、队列、日志、限流等），按技术基线判断允许/禁止。用户问能不能用某个库、要新增依赖或换库时使用。
---

# 技术选型

1. 读 `doc/框架/规范/技术选型/README.md`、`技术栈.md`、`按需索引.md`、`rules/bq-tech-gates.md`。
2. 确认需求类别：HTTP、认证、口令、数据库、缓存、队列、日志、限流、测试、配置、文档。
3. 查基线：
   - 在 `runtime` / `dev`：基线可用；
   - 在 `optionalRuntime` / `optionalDev`：opt-in，需写清项目为什么启用；
   - 在 `forbidden`：拒绝；
   - 都不在：未登记，必须走技术选型评审。
4. 同一能力只允许一个主库；不并存 TypeORM/Prisma、passport/@nestjs/jwt、两套缓存/队列。
5. 业务代码不直接依赖客户端；通过 `domain/i_infra` 端口和 `infra` 适配器使用。
6. 需要新增时，更新 `package.json` + `scripts/tech-baseline.json`，按 runtime/dev/opt-in 分类，跑 `npm run check:full`，在提交说明写理由和风险。
7. 不写业务代码；只输出选型结论和需要改的文件。

## 输出格式

```text
需求：<能力>
候选：<库>
结论：允许 / 禁止 / 需评审
理由：<基线、替代方案、风险>
改动：<package.json / tech-baseline.json / 文档>
验证：<命令>
```
