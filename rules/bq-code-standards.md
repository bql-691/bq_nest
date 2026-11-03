# 代码硬约束

文件放置、命名和注入以 `doc/项目文档/代码撰写规范.md` 为准。业务行为以用户请求里写出路径的业务文档和模块主文档为准。用户请求里写出路径的业务文档、模块主文档、`doc/项目文档/代码撰写规范.md` 对同一件事写出不同要求时，停止实现，向用户列出这些原文。

本模块指本次要改的 `src/features/<目录名>`。基础应用迭代中，本模块指文件名括号中的 `src/app/<目录>`。

## 分层

| 层             | 可以依赖                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `domain`       | 本模块 `domain`，以及 `src/app/domain` 的 `Actor`、`DomainError`                               |
| `application`  | 本模块 `domain`，以及 `src/app/domain`                                                         |
| `infra`        | 本模块 `domain`，以及 `src/app/prisma`                                                         |
| `presentation` | 本模块 `application`，以及 `src/app/auth`，和项目架构数据流图里写出的其他功能模块实体、`Actor` |

`src/app` 不写业务用例。`domain` 不引用 Controller，也不引用 Prisma。没有内容的层不建空目录。

仓储接口只表达取出和保存聚合，不出现 SQL。接口返回领域对象。

聚合根是外部唯一可以修改的实体。Controller 和其他模块不绕过聚合根改内部实体。

登录返回 `{ token, user }`。`user` 的类型是 `PublicUser`。`passwordHash` 不出现在这个结果里。

用例失败时抛 `DomainError`，消息使用文案键。用例不组装 `{ code, message, data }`。

## 注入与入口

- 用例、仓储使用 `@Injectable()`，并写入所在 `Module` 的 `providers`。模块内默认单例。不要在用例里 `new` 仓储。
- 端口用 `{ provide: 端口, useClass: 实现 }` 绑定一次。用例构造函数声明端口类型，不声明 Prisma 或 bcrypt。
- `src/features/<name>/<name>_module.ts` 声明 Controller、用例和端口绑定。它不写业务判断。文件顶部导入 `./i18n/index.js`。
- 副作用 import 放在文件最上方，单独成行。类型使用 `import type`。

## 路由与文案

- 路由写在本模块 Controller 上。公开路由加 `@Public()`，其余需要登录。
- 实现一篇功能模块文档时，不修改 `src/app/http/**`、`src/app/auth/**`。
- 文案放进该模块的 `i18n`，同时提供 `zh` 和 `en`。`DomainError` 和 DTO 的 `message` 使用文案键。`AllExceptionsFilter` 按 `Accept-Language` 翻译。成功响应的 `message: 'ok'` 保持原文。
- 相对导入写到文件，并带 `.js` 后缀。没有 `@/` 别名。同一功能模块内部使用相对路径。不引用其他模块的 `infra`。

## 命名

目录和文件使用小写蛇形。类使用帕斯卡。函数和方法使用小驼峰。

| 种类     | 形式                                        |
| -------- | ------------------------------------------- |
| 模块     | `*_module.ts`，类名 `名称Module`            |
| 用例     | `*_application.ts`，类名 `名称Application`  |
| 控制器   | `*_controller.ts`，类名 `名称Controller`    |
| 入参     | `*_dto.ts`，放在 `presentation/dto`         |
| 仓储实现 | `*_repository.ts`，放在 `infra/persistence` |
| 接口     | 抽象类。仓储文件 `i_` 前缀、类名 `I` 前缀   |
| 实体     | 业务名。新增实体的类名不加 `Entity` 后缀    |
| 文案     | `zh_cn.ts`、`en_us.ts`                      |
| 测试     | 与被测文件同目录，`*.spec.ts`               |

## 环境

- 密钥只放在仓库根目录的 `.env`。`.env` 不提交。
- 实现一篇功能模块文档时，不在 `package.json` 增加依赖。
