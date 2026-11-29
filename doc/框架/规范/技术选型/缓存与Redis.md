# 缓存与 Redis

## 定位

缓存不是事实来源。默认用内存缓存；生产多实例时再加 Redis。

## 固定

- 缓存 API 用 `@nestjs/cache-manager` + `cache-manager`。
- Redis store 用 `@keyv/redis`；与 `cache-manager@7` 配套的是 `@keyv/redis@5` + `keyv@5`。
- 通过 `app/platform` 的 `ICache` 端口使用；`domain` / `application` 不直接 import 任何 Redis 客户端。
- key 必须带命名空间：`bq_nest:<feature>:<purpose>:<id>`。
- 每个 key 必须有 TTL；不设永久缓存，除非有明确淘汰策略。
- 缓存是加速层，不是事实来源；数据库/领域对象仍是权威。
- 缓存失败不阻断主流程；读不到就走数据库。

## ioredis 的位置

- ioredis 只用于 BullMQ、分布式锁、低层 Redis 操作。
- 不把 ioredis 当缓存 API；不并存第二套缓存客户端。
- 队列和缓存可以共用 Redis 实例，但 key 前缀和用途分开。

## 规则

- 不用 Redis 存领域事件作为唯一记录；可靠事件用 outbox。
- 不用 Redis 做跨模块同步调用；跨模块走 application 契约。
- 不缓存口令、token、密钥、完整用户隐私数据。
- 缓存穿透/雪崩：空值短 TTL、随机过期、必要时的互斥重建。
- 分布式锁必须有超时和持有者校验，不无限续期。

## 检查

- `check:architecture`：domain/application 不 import ioredis/`@keyv/redis`。
- `check:tech`：`@nestjs/cache-manager`、`cache-manager`、`keyv`、`@keyv/redis` 在基线；ioredis 是 opt-in。
