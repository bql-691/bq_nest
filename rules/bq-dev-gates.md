# 开发门禁

命令清单、阶段和失败处理以 [门禁](../doc/框架/规范/门禁.md) 为准。本文件只规定 Agent 的执行时机。

## 时机

- 提交前：跑 fast 门禁（`npm run check`）。
- 开发完成：`npm run check` + `npm test`。
- 代码审查：`npm run check` + `npm run build`。
- 发布：`npm run check:full` + `npm run test:e2e`。

## 失败

- 失败就停，报告命令、输出和需要谁决定。
- 不把 `skip` 当 `pass`；跳过项写明原因。
- 不用 `--no-verify`，不改脚本绕过。
- 用户明确要求跳过时，记录原因、范围和风险。

## 证据

保留命令、输出摘要、测试名、构建结果；没有证据不写“完成”。
