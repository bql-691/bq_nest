# 规则索引

规则按职责分开，不按功能堆叠。bq_nest 是服务端技术选型脚手架；业务文档标准在项目自己的 `doc/项目文档/`。

| 文件                                         | 职责                                           | 什么时候读               |
| -------------------------------------------- | ---------------------------------------------- | ------------------------ |
| [bq-doc-driven.md](bq-doc-driven.md)         | 文档优先级、确认语句、可改路径、跨模块         | 开始写文档或实现前       |
| [bq-code-standards.md](bq-code-standards.md) | 分层、模型、命名、注入、路径、目录硬约束       | 写代码前和 review 时     |
| [bq-tech-gates.md](bq-tech-gates.md)         | 技术基线、允许/禁止库、JWT/数据库/Redis 等限制 | 新增依赖或换库前         |
| [bq-dev-gates.md](bq-dev-gates.md)           | 开发门禁：提交前、阶段、全量                   | 每次提交和阶段结束前     |
| [bq-workflow.md](bq-workflow.md)             | 规划、开发、审查、测试四阶段                   | 规划、开发、审查、测试时 |
| [bq-git-commit.md](bq-git-commit.md)         | 提交格式、提交范围                             | 用户明确要求提交时       |

## 详细文档

| 文档                                                  | 作用                           |
| ----------------------------------------------------- | ------------------------------ |
| [技术选型](../doc/框架/规范/技术选型/README.md)       | 能用什么库、不能用什么库       |
| [技术栈](../doc/框架/规范/技术选型/技术栈.md)         | 当前固定基线                   |
| [服务端差异](../doc/框架/规范/代码边界/服务端差异.md) | 哪些像 bq_react，哪些保留 Nest |
| [代码边界](../doc/框架/规范/代码边界/README.md)       | 文件放哪、怎么命名、依赖谁     |
| [测试分层](../doc/框架/规范/测试/分层.md)             | 每层测什么                     |
| [门禁](../doc/框架/规范/门禁.md)                      | 命令、阶段、失败处理           |
| [skills](../skills)                                   | 把规则转成执行清单，不新增规则 |

## 优先级

1. 用户本次请求和用户指定的业务文档决定“做什么”。
2. [bq-doc-driven.md](bq-doc-driven.md) 决定“能改哪些路径、什么时候必须停”。
3. [bq-code-standards.md](bq-code-standards.md) 决定“代码必须满足什么”。
4. [bq-tech-gates.md](bq-tech-gates.md) 决定“能不能用这个库”。
5. [bq-dev-gates.md](bq-dev-gates.md) 决定“什么算通过”。
6. [bq-workflow.md](bq-workflow.md) 决定“先做哪一阶段”。
7. 详细文档提供细节；`skills/` 只转执行步骤。

## 冲突处理

- 业务文档之间冲突：按 `bq-doc-driven.md` 的文档优先级，停止并列出原文。
- 规则文档之间冲突：以 `bq-code-standards.md` 和 `bq-tech-gates.md` 为准；仍无法判断时停止，列出冲突原文。
- skill 与规则冲突：以规则为准，并修 skill。

## 与 bq_react 的关系

- 两端共享分层、命名、模型分类、门禁和文档写作思路。
- bq_nest 保留 Nest 的 Module、DI、Controller、DTO、Guard、Filter、Lifecycle。
- 前端专属的 Page、ViewModel、组件、主题、Worker、MobX 不进入 bq_nest。
