# bq_nest

> 迁移状态（框架文档第二阶段）：本文件迁移自 `bq_project_standards/技术框架/bq_nest.md`（源标准 `0.42.0`，源提交 `9a2194b6`）；`bq_project_standards` 旧仓库已于 2026-12-16 从本地工作区删除；当前权威来源是本框架仓 `.harness/docs/`，正文中指向旧仓库的历史相对链接与命令示例不再解析或执行，迁移时的来源信息与路径写法保留。正文只做搬家、路径/链接修正与去重指针；权威映射见 [MIGRATION](<../../../../bq-standard-harness/docs/process/MIGRATION.md>)。

状态：已确认
版本：1
负责人：System Tech Manager
最后更新：2026-12-01
端类型：server（跨端；PC bundle 的 local service）
批准版本：`v0.1.0`
雷达环：Adopt

## 1. 定位

NestJS 服务端脚手架。入口仓库：`bq_cli/nest`。

适用：需要 HTTP API、认证、Prisma 数据访问、i18n 的服务端；PC 交付包的本地服务
（`<delivery>/bq_nest/`，交付根即 `<product>_pc` end）；跨端 API 交付单元。

不适用：纯静态站点、无服务端的客户端工具、需要其他语言运行时的后端；**不能当 client /
renderer / Electron 壳**，不渲染 UI，不承担 Electron 生命周期。`bq_nest` 是当前唯一已批准
server 能力，Flutter 和 React Native 不能列成 service。

## 2. 创建

以 annotated tag `v0.1.0`（commit `30ec7061e03e42acfbe4b2071a2aec5132cc745d`）为基线。tag 当前只在本地工作区、尚未 push；tag 发布前，必须从已打 tag 的本地仓库生成，不能用远端 `main` 代替。本地生成：

```bash
cd /path/to/local/bq_nest        # 已打 v0.1.0 tag 的本地仓库
git tag -l v0.1.0                # 必须能查到
git checkout v0.1.0
bash scripts/create.sh local /path/to/<product>
```

tag push 后可直接 `git clone --branch v0.1.0 https://git.liangbaiqiang.com/bql/bq_nest.git`。远程 `create.sh` 当前默认 `REF=main`；在 `v0.1.0` 发布到远端前，远程模式不能视为批准基线。需要远程时显式固定 `BQ_REF=v0.1.0`。

`create.sh` 支持 `--no-doc` / `--no-rules` / `--skip-install` / `--no-install` / `--no-git`。
`--skip-install` 保留为测试用本地脚手架（跳过依赖/Prisma/数据库，仍格式化）；`--no-install` 跳过依赖、
Prisma/数据库和格式化，不需要 Prettier；`--no-git` 跳过 git init。生成后包名/端名是
`<product>_nest`（例如 `shop` → `shop_nest`）；生成物不包含 `create.sh`、`apply-name.mjs`、
`check_generator.sh` 或 `check:generator`。

PC 交付包的组件目录固定为 `<delivery>/bq_nest/`（交付根即 `<product>_pc` end），它是 bundle 内
component slot，不是独立端；`framework` 字段仍写 `bq_nest@v0.1.0`。规则见
[命名规范](../../../../bq-standard-harness/docs/process/命名规范.md)。

本地/远程模式见 [bq_nest README](../../README.md)。

## 3. 固定基线

以 `v0.1.0` tag 的 `package.json`、`package-lock.json` 为准。母版不抄版本号，只登记技术类别：

| 作用 | 技术 |
| --- | --- |
| HTTP 服务 | NestJS 12，Express adapter |
| 语言 | TypeScript（ESM，相对导入带 `.js`） |
| 校验与报文 | Zod 4 + `StandardSchemaValidationPipe` |
| 访问凭证 | `@nestjs/jwt`；短期 access token + refresh rotation（无 passport） |
| 口令 | Argon2id（`@node-rs/argon2`） |
| 数据库 | Prisma 7；开发 SQLite（better-sqlite3 适配器），生产 PostgreSQL |
| 配置 | `@nestjs/config` + Zod 校验 `.env` |
| 文案 | i18next |
| 测试 | Vitest 4 + supertest |
| 检查 | oxlint、Prettier、结构/命名/架构/文档/i18n/技术门禁 |

项目不逐项选这些库的版本，也不在功能迭代里新增依赖。

## 4. 架构与规则

- 分层与模块：[项目架构](../../doc/项目文档/项目架构.md)
- 命名、注入、分层：[代码撰写规范](../../doc/项目文档/代码撰写规范.md)
- 技术栈与报文：[技术栈](../../doc/框架/规范/技术选型/技术栈.md)
- 代码硬约束：[bq-code-standards](../../rules/bq-code-standards.md)
- 文档驱动迭代：[bq-doc-driven](../../rules/bq-doc-driven.md)
- 门禁：[门禁](../../doc/框架/规范/门禁.md)
- 技能：[skills](../../skills)

代码约束/检查通过 harness framework provider 的 G5 framework gate `check:code` 执行：
`.harness/framework.manifest.json` 调用 `.harness/gates/code-gates.mjs`，包装用 `BQ_PROJECT_ROOT`
定位被检查代码根（single 为项目根；PC bundle 为 `<delivery>/bq_nest/`）后，以该代码根为 cwd 运行框架仓根
`scripts/` 的八项依赖无关代码检查（structure、naming、architecture、file size、comments、docs、i18n、tech）。`format:check`（Prettier）与
`lint`（oxlint）依赖安装与格式化环境，不在该 G5 代码约束 gate 内，仍由项目安装依赖后通过自己的
`npm run check` 执行；`check_generator.sh` 只用于框架模板回归。bq_nest 仍没有 tech policy pack，
不虚构 `bq_nest-standard`；框架代码约束不从 tech policy pack 进入门禁。

## 5. 系统级约束

- 契约：成功响应 `{ code: 200, message: 'ok', data }`；失败 `code` 与 HTTP 状态一致，`data` 为 `null`；以项目 `contracts/` 为准。
- 角色：`bq_nest` 是 server/local service，不是 client；PC bundle 中由 Electron main 启动/
  监督，只绑 loopback，不渲染 UI、不持有窗口生命周期。
- 认证：`POST /auth/register`、`POST /auth/login`、`POST /auth/refresh`、`POST /auth/logout`、`GET /auth/me`；`Authorization: Bearer <token>`。
- 文案：`AppError` 和 DTO 的 `message` 使用文案键；`Accept-Language` 翻译。
- 安全：Argon2id；access + refresh rotation；校验 `iss`/`aud`/`alg`/`typ`；helmet、CORS、限流；生产必须替换 `.env.example` 的 JWT 占位符。
- 数据：Prisma 迁移可回滚；不把密钥写进代码或仓库。
- 依赖：实现功能模块时不在 `package.json` 增加依赖；确需新增走 RFC/ADR。

## 6. 升级与退出

- 升级：新 tag → 质量评审 → 更新 `frameworks/index.json` 的 `approvedVersion` → 写迁移说明。
- 不在项目里长期维护框架分支；确需分叉走例外 ADR，并评估回灌。
- 退出：出现替代服务端框架或安全/架构基线无法在次版本修复时，按 [标准继承与版本](../../../../bq-standard-harness/docs/process/标准继承与版本.md) 标 Hold、停止新项目使用、写迁移 ADR；保留历史 tag 与登记。
- 退出条件：安全/架构基线回归且无法修复，或服务端技术基线迁移到替代框架。

## 7. 雷达

- 环：Adopt。
- 批准版本：`v0.1.0`。
- Owner：System Tech Manager。
- 评审：2026-12-01 独立质量评审通过（原记录路径 `bq_project_standards/research/2026-12-01/quality-review-bq_nest-20261201-final.md`；旧仓库已于 2026-12-16 删除，原链接不再解析）。
- 复审：每季度；下次 2027-03-01。
