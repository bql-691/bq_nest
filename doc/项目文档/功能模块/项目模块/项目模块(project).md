# 项目模块

## 目录

- [模块目录结构](#模块目录结构)
- [功能定义](#功能定义)
- [核心业务层](#核心业务层)
  - [ProjectController](#projectcontroller)
- [核心模型](#核心模型)
- [核心业务](#核心业务)
  - [保存项目](#保存项目)
  - [读取项目](#读取项目)

## 模块目录结构

```text
src/features/project/
├── application/
│   ├── commands/
│   │   └── save_project_command.ts
│   ├── queries/
│   │   ├── get_project_query.ts
│   │   └── list_projects_query.ts
│   ├── read_models/
│   │   ├── project_detail_read_model.ts
│   │   └── project_summary_read_model.ts
│   ├── results/
│   │   └── save_project_result.ts
│   ├── project_application.ts
│   └── __tests__/
│       └── project_application.test.ts
├── domain/
│   ├── entities/
│   │   ├── document.ts
│   │   ├── line_shape.ts
│   │   ├── rect_shape.ts
│   │   ├── shape.type.ts
│   │   └── project.ts
│   ├── values/
│   │   ├── project_id.ts
│   │   ├── project_name.ts
│   │   └── shape_id.ts
│   ├── events/
│   │   ├── project_created_event.ts
│   │   ├── project_document_replaced_event.ts
│   │   └── project_renamed_event.ts
│   ├── services/
│   │   └── policies/
│   │       └── project_access_policy.ts
│   ├── i_infra/
│   │   └── repositories/
│   │       └── i_project_repository.ts
│   └── __tests__/
│       └── project.test.ts
├── infra/
│   └── persistence/
│       └── prisma_project_repository.ts
├── i18n/
│   ├── en_us.ts
│   ├── index.ts
│   └── zh_cn.ts
├── presentation/
│   ├── dto/
│   │   ├── document_dto.ts
│   │   ├── line_shape_dto.ts
│   │   ├── rect_shape_dto.ts
│   │   └── save_project_dto.ts
│   ├── parsers/
│   │   └── project_snapshot_parser.ts
│   ├── project_controller.ts
│   └── __tests__/
│       └── project_snapshot_parser.test.ts
└── project_module.ts
```

`project_module.ts` 把 `IProjectRepository` 绑到 `PrismaProjectRepository`，导入 `PlatformModule` 取得 `IEventBus`，并注册 `ProjectSnapshotParser`。

## 功能定义

项目模块按调用者维护 `Project` 聚合。

- `list(query)`：列出 `ownerId` 等于 `query.actorId` 的项目摘要，按 `updatedAt` 从新到旧。
- `get(query)`：读取一个项目详情。不存在，或调用者不能访问时，返回 404。
- `save(command)`：校验报文并保存整个聚合。新建时 `ownerId` 取 `command.actorId`；已存在时沿用原来的 `ownerId`，并用 `version` 做乐观锁。

这些方法在 `ProjectApplication`。列表返回 `ProjectSummaryReadModel`，不包含 `document`；详情返回 `ProjectDetailReadModel`，包含 `document`。

`updatedAt` 由服务端时钟写入，不再信任客户端报文里的 `updatedAt`。并发保存冲突返回 409，消息键是 `project.err_version_conflict`。

## 核心业务层

### ProjectController

项目接口。文件：`src/features/project/presentation/project_controller.ts`。路由前缀是 `projects`。三个方法都需要凭证。

| 方法                                   | 说明                                                                |
| -------------------------------------- | ------------------------------------------------------------------- |
| `list(actor)`                          | `GET /projects`。返回摘要                                           |
| `get(actor, id)`                       | `GET /projects/:id`。返回详情                                       |
| `save(actor, id, dto: SaveProjectDto)` | `PUT /projects/:id`。DTO 校验结构，Parser 收成 `SaveProjectCommand` |

`ProjectSnapshotParser` 负责：

- 路径 `id` 与报文 `id` 一致；
- `type` 判别字段收成 `LineShape` / `RectShape`；
- 缺少 `document` 时按空文档处理；
- 把 `Actor` 的 `project:write` 转成 `canWriteAny`。

## 核心模型

`Project` 是聚合根。文件：`src/features/project/domain/entities/project.ts`。

| 类型                 | 文件                                                                       | 定义                                                                                   |
| -------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Project`            | `src/features/project/domain/entities/project.ts`                          | 聚合根。持有 `ProjectId`、`ProjectName`、`Document`、`ownerId`、`updatedAt`、`version` |
| `Document`           | `src/features/project/domain/entities/document.ts`                         | 图形文档。`shapes` 只读，图形 id 唯一                                                  |
| `LineShape`          | `src/features/project/domain/entities/line_shape.ts`                       | 线段。坐标是有限数                                                                     |
| `RectShape`          | `src/features/project/domain/entities/rect_shape.ts`                       | 矩形。坐标有限，宽高大于 0                                                             |
| `ProjectId`          | `src/features/project/domain/values/project_id.ts`                         | 非空项目 id                                                                            |
| `ProjectName`        | `src/features/project/domain/values/project_name.ts`                       | 去掉首尾空白，非空                                                                     |
| `ShapeId`            | `src/features/project/domain/values/shape_id.ts`                           | 非空图形 id                                                                            |
| `IProjectRepository` | `src/features/project/domain/i_infra/repositories/i_project_repository.ts` | `list(ownerId)`、`get(id)`、`save(project)`                                            |

```mermaid
classDiagram
  class Project {
    id
    nameValue
    documentValue
    ownerId
    updatedAtValue
    versionValue
    create(input)
    restore(input)
    rename(name, now)
    replaceDocument(document, now)
    markPersisted(version)
  }
  class Document {
    shapes
    create(shapes)
    restore(shapes)
  }
  class LineShape {
    id
    x1
    y1
    x2
    y2
  }
  class RectShape {
    id
    x
    y
    width
    height
  }
  Project --> Document
  Document --> LineShape
  Document --> RectShape
```

不变量：

- 名称 trim 后非空。
- 图形 id 在文档内唯一。
- 坐标和宽高是有限数；矩形宽高大于 0。
- `ownerId` 创建后不可变。
- `updatedAt` 由服务端写入。
- `version` 新建时为 0，落库后为 1；更新时按 `version` 比较，成功后递增。

`Project.create` 记录 `ProjectCreatedEvent`。`rename` 只在名称变化时记录 `ProjectRenamedEvent`。`replaceDocument` 记录 `ProjectDocumentReplacedEvent`。`pullEvents` 取走事件，由 application 在保存成功后发布。

## 核心业务

### 保存项目

```mermaid
sequenceDiagram
  participant ProjectController
  participant ProjectSnapshotParser
  participant ProjectApplication
  participant IProjectRepository
  participant IEventBus

  ProjectController->>ProjectSnapshotParser: toSaveCommand(id, dto, actor)
  ProjectController->>ProjectApplication: save(command)
  ProjectApplication->>IProjectRepository: get(id)
  ProjectApplication->>ProjectApplication: create / replaceDocument / rename
  ProjectApplication->>IProjectRepository: save(project)
  ProjectApplication->>IEventBus: publish(events)
  ProjectApplication-->>ProjectController: SaveProjectResult
```

`ProjectController.save` 把 `SaveProjectDto` 交给 Parser，得到 `SaveProjectCommand`。用例先 `get`：

- 不存在：`Project.create`，`ownerId` 取 `actorId`。
- 已存在：`ProjectAccessPolicy.canRead` 通过后，`replaceDocument` 和 `rename`。

`PrismaProjectRepository.save`：

- `isNewProject` 为真：`create`，`version = 1`，再 `markPersisted(1)`。
- 否则：`updateMany({ where: { id, version } })`，`version` 递增；`count === 0` 抛 `project.err_version_conflict`。

### 读取项目

```mermaid
sequenceDiagram
  participant ProjectController
  participant ProjectApplication
  participant IProjectRepository

  ProjectController->>ProjectApplication: get(GetProjectQuery)
  ProjectApplication->>IProjectRepository: get(id)
  ProjectApplication->>ProjectApplication: ProjectAccessPolicy.canRead
  ProjectApplication-->>ProjectController: ProjectDetailReadModel
```

`list` 只返回摘要，不加载 `document`。`get` 在项目不存在或调用者不能访问时都返回 404，消息键是 `project.err_not_found`。
