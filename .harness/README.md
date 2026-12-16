# bq_nest `.harness`

本目录属于 **bq_nest 框架仓**。当前包含框架 manifest、框架文档与准入资料；**不包含 bq_nest tech
policy pack、checks 或 conformance**。因此 bq_nest 交付项目当前 `project.json#standardsPolicy` 保持
base+design（不虚构 bq_nest tech pack），仅用于 registry 解析、framework manifest/overlay 与代码脚手架。

## 1. 内容

- `framework.manifest.json`：`bq-framework/1`，`id=bq_nest`、`version=v0.1.0`、`kind=server`、
  `owns=["src/**"]`、`gates=[]`；用于 harness registry resolution 与 `loadFrameworks` 兼容，不声明任何
  design profiles/qualityProfile/packetSections。
- [docs/README.md](docs/README.md)：文档目录入口与归属说明。
- [docs/framework.md](docs/framework.md)：bq_nest 框架准入文档，迁移自 `bq_project_standards/技术框架/bq_nest.md`。

## 2. 来源与状态

- 源标准：`bq_project_standards@0.42.0`（提交 `9a2194b6`）。
- `bq_project_standards` 旧仓库已于 2026-12-16 从本地工作区删除；当前框架文档的权威来源是
  `bq_nest` 框架仓 `.harness/docs/`，历史源路径仅作 provenance 记录。
- harness `frameworks/index.json` 的 `bq_nest.doc` 已指向 `docs/framework.md`。
- **当前没有 bq_nest tech policy pack / checks / conformance**；未来增加必须单独设计、评审，并与本目录的
  manifest/文档身份区分，不能把 tech pack 伪装成框架 manifest 或假造标准规则。
