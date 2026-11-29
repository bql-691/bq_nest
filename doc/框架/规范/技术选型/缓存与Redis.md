# 缓存与 Redis

## 定位

Redis 不是脚手架默认依赖。需要缓存、分布式锁、限流共享状态时再加，先过 [技术选型门禁](../../../../rules/bq-tech-gates.md)。

## 固定

- 客户端只用 ioredis；不并存 node-redis / cache-manager 作为第二套。
- 通过 `app/platform/cache` 的端口使用；`domain` / `application` 不直接 import ioredis。
- key 必须带命名空间：`<project>:<feature>:<purpose>:<id>`。
- 每个 key 必须有 TTL；不设永久缓存，除非有明确淘汰策略。
- 缓存是加速层，不是事实来源；数据库/领域对象仍是权威。
- 缓存失败不阻断主流程；读不到就走数据库。

## 规则

- 不用 Redis 存领域事件作为唯一记录；可靠事件用 outbox。
- 不用 Redis 做跨模块同步调用；跨模块走 application 契约。
- 不缓存口令、token、密钥、完整用户隐私数据。
- 缓存穿透/雪崩：空值短 TTL、随机过期、必要时的互斥重建。
- 分布式锁必须有超时和持有者校验，不无限续期。

## 检查

- `check:architecture`：domain/application 不 import ioredis。
- `check:tech`：ioredis 在允许清单；未登记依赖直接失败。
