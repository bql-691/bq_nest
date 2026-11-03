# 提交说明

从新提交开始使用下面的格式。不改写已有历史。

```text
<type>(<scope>): <subject>

<body>

Doc: <恰好一篇文档的路径>
```

| type       | 何时用                                                                      | scope                                                                               |
| ---------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `docs`     | 只撰写或修改一篇正式文档。此时用户尚未确认，提交里没有 `src/`               | 功能模块目录名，如 `security`；基础应用写 `app-<目录名>`；项目架构写 `architecture` |
| `feat`     | 用户已写出「文档没有问题」和「业务正常」之后，按该文档实现新行为            | 功能模块目录名，如 `security`；基础应用写 `app-<目录名>`                            |
| `fix`      | 用户已写出「文档没有问题」和「业务正常」之后，按该文档修正已有行为          | 功能模块目录名，如 `security`；基础应用写 `app-<目录名>`                            |
| `refactor` | 行为不变的结构调整。一次提交只包含一个功能模块目录，或一个 `src/app/<目录>` | 功能模块目录名，如 `security`；基础应用写 `app-<目录名>`                            |
| `chore`    | 脚本、依赖、`rules/`、`skills/`、`.cursor/rules/`、`.cursor/skills/`        | `chore`                                                                             |

基础应用的 scope 使用目录名：`app-http`、`app-i18n`、`app-prisma`、`app-auth`、`app-domain`。

## 一次提交的范围

文档和代码分开提交。同一次提交里不能同时出现 `doc/项目文档/` 和 `src/`。

`docs` 只暂存这一篇正式文档。用户已回复「允许跨模块」并写出多篇正式文档路径时，按每篇文档各做一个 `docs` 提交，不把两篇正式文档放进同一次提交。

`feat`、`fix`、`refactor` 只暂存一个功能模块目录，或一个 `src/app/<目录>`。用户已回复「允许跨模块」并写出多个 `src/features/<目录>` 时，按每个目录各做一个提交。这些提交不暂存 `doc/`。`test/app.e2e-spec.ts` 里本次模块的用例可以跟该模块的 `feat` 或 `fix` 一起暂存。工作区中本次范围以外的改动保持未暂存。

`docs`、`feat`、`fix` 的 `Doc:` 只能有一行，指向这次撰写或实现的那篇正式文档。用户还没有写出「文档没有问题」和「业务正常」时，不创建 `feat` 或 `fix`。`chore` 不写 `Doc:`。

改 `rules/` 或 `skills/` 时，仓库根和 `.cursor/` 两份一起提交。`.cursor/rules/*.mdc` 只比 `rules/*.md` 多 frontmatter，正文保持相同。`skills/` 与 `.cursor/skills/` 的 `SKILL.md` 保持相同。

## 约束

- `subject` 用英文祈使句，不超过 72 个字符，不加句号。说明做了什么，不罗列文件名。
- `body` 写原因。
- 提交前 `.husky/pre-commit` 会跑 `format:check` 和 `lint`。不使用 `--no-verify`。
- 不提交 `.env`、密钥、`*.db`、`src/generated` 和 Prisma 的 `.agents`。用户没有明确要求时不执行 `git commit`，也不推送远程。
- 钩子失败时修问题并新建一次提交。同时满足下面三件事才可以使用 `--amend`：用户明确要求 amend；这个提交是当前对话中创建的；`git status` 显示该提交尚未推送到远程。

## 示例

```text
docs(security): describe the login failure message key

Record the key before changing the login use case.

Doc: doc/项目文档/功能模块/安全模块/安全模块(security).md
```

```text
feat(security): reject an unknown password with the credentials key

The filter translates security.err_invalid_credentials from Accept-Language.

Doc: doc/项目文档/功能模块/安全模块/安全模块(security).md
```

```text
fix(app-http): keep the success envelope message as ok

Translated errors stay on the exception filter.

Doc: doc/项目文档/基础应用/HTTP(http).md
```
