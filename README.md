# bq_nest

NestJS 服务端脚手架。领域、应用、基础设施和命名与 `bq_react` 对齐，HTTP、模块、DTO、守卫保留 Nest 形态。创建新项目时，包名会换成你传入的项目名；`bq_react` 是框架名，保持不变。

例如项目名是 `shop`，包名变成 `shop_nest`。

## 创建项目

项目名是目标目录的最后一段，需为小写字母开头，只含小写字母、数字和连字符。默认会执行 `npm install`，复制 `.env`，并生成 Prisma 客户端和数据库；可用 `--no-install` 跳过依赖/Prisma/格式化，`--no-git` 跳过 git init。生成的代码项目不包含框架自己的 `.harness` 标准源。

### 远程

```bash
curl -fsSL https://git.liangbaiqiang.com/bql/bq_nest/raw/branch/main/scripts/create.sh | bash -s -- shop
```

这会在当前目录生成 `shop`。需要 Node.js 和 curl。

### 本地

先克隆模板仓库，再在指定目录生成项目。本地模式不会下载，也不会改动模板仓库本身。需要 Node.js。

```bash
git clone https://git.liangbaiqiang.com/bql/bq_nest.git
cd bq_nest
bash scripts/create.sh local /path/to/shop
```

`/path/to/shop` 的项目名是 `shop`。目标目录不能已经存在，也不能放在模板仓库里面。

可选参数：

- `--no-doc`：不带 `doc` 目录及其内部文件
- `--no-rules`：不带 `rules`、`skills`，以及 `.cursor` 中的副本
- `--skip-install`：本地测试用；跳过依赖、Prisma 客户端和数据库生成，仍做 Prettier 格式化
- `--no-install`：跳过依赖、Prisma 客户端/数据库生成和格式化（脚手架/交付项目用，不需要 Prettier）
- `--no-git`：跳过 `git init` 并移除 `.git`

```bash
bash scripts/create.sh local /path/to/shop --no-doc --no-rules
bash scripts/create.sh local /path/to/shop --no-install --no-git
```

生成的代码项目不包含框架仓的 `.harness` 标准源；使用 `--no-git` 且仍执行安装时，`npm install` 以
`HUSKY=0` 跳过 husky prepare。

生成之后：

```bash
cd /path/to/shop
npm run start:dev
```

## 开发

```bash
npm install
npm run start:dev
```

常用命令：

| 命令                 | 作用                                                                       |
| -------------------- | -------------------------------------------------------------------------- |
| `npm run start:dev`  | 监听模式启动                                                               |
| `npm run build`      | 生成 Prisma 客户端并构建                                                   |
| `npm test`           | 单元测试                                                                   |
| `npm run test:e2e`   | 端到端测试                                                                 |
| `npm run check`      | 格式、lint、结构、命名、分层、文件规模、中文注释、文档、i18n、技术基线检查 |
| `npm run check:full` | `check` + 单测 + 构建                                                      |
| `npm run format`     | Prettier 格式化                                                            |

## 目录

```text
src/
├── app/                  # 应用壳：组合根、认证、配置、上下文、健康检查、HTTP、i18n
├── infra/                # 全局适配器：Prisma、Cache、EventBus
├── features/<name>/      # 功能模块：domain/application/infra/presentation/i18n
├── shared/               # 跨模块契约、共享内核、端口
└── main.ts
```

功能模块分层：

- `domain`：实体、值对象、枚举、领域事件、领域服务、`i_infra` 端口。
- `application`：Command、Query、ReadModel、Result 和 `*Application` 用例编排。
- `infra`：仓储、ACL、加密、认证等端口实现。
- `presentation`：Controller、DTO、请求解析。

## 已内置

- Zod 4 + `StandardSchemaValidationPipe` 校验请求。
- `@nestjs/jwt` access token + refresh token rotation；Argon2id 口令哈希。
- Prisma 7；开发 SQLite，生产 PostgreSQL。
- `@nestjs/cache-manager` + Keyv；设置 `REDIS_URL` 后使用 Redis。
- `@nestjs/terminus` 健康检查：`/health/live`、`/health/ready`。
- `@nestjs/swagger` OpenAPI：`/docs`、`/docs/zh`、`/docs/en`。
- `@nestjs/throttler` 全局限流、helmet 安全头。
- 环境变量由 Zod 在启动时校验。
- `nestjs-cls` 请求上下文：`requestId`、语言、`Actor`，响应带 `X-Request-Id`。

## 规则与文档

- [框架文档](doc/框架/README.md)
- [项目架构](doc/项目文档/项目架构.md)
- [代码撰写规范](doc/项目文档/代码撰写规范.md)
- [服务端差异](doc/框架/规范/代码边界/服务端差异.md)
- [技术选型](doc/框架/规范/技术选型/README.md)
- [技术栈](doc/框架/规范/技术选型/技术栈.md)
- [规则索引](rules/README.md)
- [代码硬约束](rules/bq-code-standards.md)
- [模块文档](doc/项目文档/功能模块)

提交前会跑 `format:check`、`lint`、`check:structure`、`check:naming`、`check:architecture`、`check:size`、`check:comments`、`check:docs`、`check:i18n`、`check:tech`。失败就修，不使用 `--no-verify`。
