# 健康检查

## 功能定义

用 `@nestjs/terminus` 提供 liveness 和 readiness。端点公开，不要求登录。

| 路由                | 检查                  | 用途                               |
| ------------------- | --------------------- | ---------------------------------- |
| `GET /health/live`  | 无依赖                | 进程是否活着；失败由编排器重启     |
| `GET /health/ready` | `SELECT 1` 检查数据库 | 是否能接流量；失败时从负载均衡摘除 |

`GET /health` 是旧的静态端点，保留兼容；新部署用 `/health/live` 和 `/health/ready`。

## 规则

- liveness 不检查数据库；数据库挂了重启进程也没用。
- readiness 只检查应用不能缺少的依赖；不要把第三方慢服务都放进来。
- 健康端点不参与业务鉴权；由 `@Public()` 标记。
- 健康端点排除在访问日志和业务指标之外，避免噪声。
- 新增依赖检查时，用 Terminus 的 indicator 或自定义 `HealthIndicator`，不要在 Controller 里写业务逻辑。
