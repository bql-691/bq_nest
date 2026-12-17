# bq_nest `.harness`

本目录属于 **bq_nest 框架仓**。当前包含 framework manifest、G5 代码门禁包装、框架文档与准入资料；
**不包含 bq_nest tech policy pack、checks 或 conformance**。因此 bq_nest 交付项目当前
`project.json#standardsPolicy` 保持 base+design（不虚构 bq_nest tech pack），本目录用于 registry 解析、
framework manifest/overlay、框架代码门禁与代码脚手架。

## 1. 内容

- `framework.manifest.json`：`bq-framework/1`，`id=bq_nest`、`version=v0.1.0`、`kind=server`、
  `owns=["src/**"]`；G5 gate `check:code` 调用 `.harness/gates/code-gates.mjs`，不声明任何
  design profiles/qualityProfile/packetSections。
- `gates/code-gates.mjs`：G5 代码约束的 `bq-framework/1` 协议包装；只运行框架仓根 `scripts/` 的现有检查
  脚本，不复制、不重写框架检查。
- [docs/README.md](docs/README.md)：文档目录入口与归属说明。
- [docs/framework.md](docs/framework.md)：bq_nest 框架准入文档，迁移自 `bq_project_standards/技术框架/bq_nest.md`。

## 2. 代码门禁

`framework.manifest.json` 的 G5 gate `check:code`：

- **入口**：`cmd=["node","gates/code-gates.mjs"]`、`cwd=.`、`timeoutMs=300000`。
- **被检查项目根**：harness 通过 `BQ_PROJECT_ROOT` 注入项目根（`bq check --dir` / `bq sign` /
  `bq framework check` 共用）；single 的代码根是项目根，PC bundle（`project.json#mode=bundle`）的代码根
  是 `<项目根>/bq_nest`。包装把子进程 cwd 设为解析后的代码根，框架脚本按 cwd 检查项目。交付项目不复制
  `.harness` 或框架脚本。
- **非 shell**：包装用 `spawn` + argv + `shell:false` 运行框架仓根 `scripts/` 中的脚本；不拼接命令字符串。
- **代码约束（全部运行，不依赖 npm install）**：`check_structure.mjs`、`check_naming.mjs`、
  `check_architecture.mjs`、`check_file_size.mjs`、`check_comments.mjs`、`check_docs.mjs`、
  `check_i18n.mjs`、`check_tech.mjs`。这些脚本只依赖 Node 标准库与项目文件；默认 `--no-install` 的
  交付项目（无 `node_modules`）也会运行，不会被跳过。单个失败输出 `CODE-GATE-<LABEL>` error finding
  （`LABEL` 为 `STRUCTURE` / `NAMING` / `ARCHITECTURE` / `SIZE` / `COMMENTS` / `DOCS` / `I18N` / `TECH`），
  消息含检查标签、脚本名、退出码和截断输出；包装自身始终退出 0 并输出 findings JSON。
- **输入/依赖缺失**：包装不预判也不跳过检查。脚本自身要求的项目输入（如 `scripts/tech-baseline.json`、
  `package-lock.json`、`VERSION`）缺失或脚本导入依赖缺失时，框架脚本按自己的语义非 0 退出，包装转为
  error finding。`check_architecture.mjs` / `check_comments.mjs` 的基线缺失按其现有脚本语义处理（不重写检查）。
- **框架脚本缺失**：八个脚本中任一在框架仓缺失时输出 `CODE-GATE-SCRIPTS-MISSING`，其余脚本仍继续运行；
  定位 `BQ_PROJECT_ROOT` 失败输出 `CODE-GATE-PROJECT-ROOT-MISSING` / `CODE-GATE-PROJECT-ROOT-INVALID`。
- **skip 边界**：解析后的代码根没有 `package.json` 时，在 stderr 写明 skip 并输出空 findings（bundle 为
  `<项目根>/bq_nest`，不回退交付根）。这是显式跳过，不是代码检查通过。
- **install/format-dependent，不在本 G5 code gate**：`format:check`（Prettier）与 `lint`（oxlint）依赖
  npm 安装与格式化环境，由项目安装依赖后通过自己的 `npm run check` 执行。这与 bq_react `check:code`
  排除 eslint/prettier 的划分一致；此处明确记录，不把未运行说成通过。
- **仅框架模板回归**：`scripts/check_generator.sh`（`npm run check:generator`）生成并检查框架模板，
  不是项目代码约束，也不再存在于生成的交付项目中，因此不在 `check:code` 内。

## 3. 来源与状态

- 源标准：`bq_project_standards@0.42.0`（提交 `9a2194b6`）。
- `bq_project_standards` 旧仓库已于 2026-12-16 从本地工作区删除；当前框架文档的权威来源是
  `bq_nest` 框架仓 `.harness/docs/`，历史源路径仅作 provenance 记录。
- harness `frameworks/index.json` 的 `bq_nest.doc` 已指向 `docs/framework.md`。
- **当前没有 bq_nest tech policy pack / checks / conformance**；未来增加必须单独设计、评审，并与本目录的
  manifest/文档身份区分，不能把 tech pack 伪装成框架 manifest 或假造标准规则。
- 代码约束从 framework manifest 的 G5 gate 进入门禁，不进入 tech policy pack；`bq_nest-standard`
  不存在，本目录不创建它。
