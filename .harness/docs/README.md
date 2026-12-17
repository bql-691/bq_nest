# bq_nest 框架文档

本目录属于 **bq_nest 框架仓**，承载 bq_nest 框架准入文档。它是当前权威来源；`bq_project_standards` 旧仓库已于 2026-12-16 从本地工作区删除，旧文件不再保留，历史链接不再解析。

## 1. 来源与归属

| 项 | 值 |
| --- | --- |
| 源仓库 | `bq_project_standards`（源标准 `0.42.0`，源提交 `9a2194b6`） |
| 迁移阶段 | 框架文档第二阶段（2026-12-16） |
| 旧源状态 | 已于 2026-12-16 从本地工作区删除；历史链接不再解析 |
| 机器登记 | harness `frameworks/index.json` 的 `bq_nest`，`doc` 指向本目录 `framework.md` |
| 迁移映射 | [MIGRATION](../../../../bq-standard-harness/docs/process/MIGRATION.md) |

## 2. 文件

- [framework.md](framework.md)：bq_nest 框架准入文档（定位、创建、固定基线、架构规则、系统约束、升级、雷达）。

## 3. 边界

- 本目录只放文档。`.harness/` 下有 `framework.manifest.json`（G5 gate `check:code` 调用 `gates/code-gates.mjs` 代码门禁包装）用于 registry/loader 与框架代码约束执行；当前仍没有 bq_nest tech policy pack、checks 或 conformance。框架代码约束通过 framework gate 执行，不进入 tech policy pack。
- 框架仓 `doc/`、`rules/`、`skills/` 仍留在仓根；`framework.md` 中的链接指向这些原位文件。
- harness 全局框架登记说明在 [frameworks/docs/README.md](../../../../bq-standard-harness/frameworks/docs/README.md)；框架路径解析说明见 [frameworks/README.md](../../../../bq-standard-harness/frameworks/README.md)。
