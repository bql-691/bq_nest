# bq_nest `.harness`（文档阶段）

本目录属于 **bq_nest 框架仓**。当前只承接框架文档，**不包含 policy pack、checks、conformance 或 framework manifest**；本阶段没有把 bq_nest 接入 harness 的策略源或门禁 loader。

## 1. 内容

- [docs/README.md](docs/README.md)：文档目录入口与归属说明。
- [docs/framework.md](docs/framework.md)：bq_nest 框架准入文档，迁移自 `bq_project_standards/技术框架/bq_nest.md`。

## 2. 来源与状态

- 源标准：`bq_project_standards@0.42.0`（提交 `9a2194b6`）。
- `bq_project_standards` 旧仓库已于 2026-12-16 从本地工作区删除；当前框架文档的权威来源是
  `bq_nest` 框架仓 `.harness/docs/`，历史源路径仅作 provenance 记录。
- harness `frameworks/index.json` 的 `bq_nest.doc` 已指向 `docs/framework.md`。
- 创建本目录不属于策略/运行时变更；如未来为 bq_nest 增加 tech pack 或 manifest，必须单独设计、评审并与本目录的文档身份区分。
