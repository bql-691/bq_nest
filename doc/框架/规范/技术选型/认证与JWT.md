# 认证与 JWT

## 固定

- 访问凭证用 `@nestjs/jwt`。
- 口令用 bcrypt，cost 由 `infra/crypto` 统一配置。
- 密钥只放 `.env` 的 `JWT_SECRET`；有效期 `JWT_EXPIRES_IN`，缺省 `7d`。
- 凭证 payload 只放 `sub`、`username`、`roles`；不放口令、邮箱、权限明细。
- 全局 `AuthGuard` 校验 `Authorization: Bearer`；`JwtPrincipalReader` 查用户并构造 `Actor`。
- 公开路由用 `@Public()`；其余默认需要登录。

## 规则

- 不用 passport、passport-jwt、`@nestjs/passport`；它们是禁止依赖。
- 不手写 JWT 签名/验签；不自己实现密码哈希。
- `JWT_SECRET` 不写进代码、日志、测试快照；e2e 用测试专用 secret。
- 用户不存在、签名无效、缺 token 统一返回 401；不泄露具体原因。
- `Actor` 是跨模块契约；security 不把 `User` 聚合暴露给其他模块。
- token 失效策略、刷新 token、黑名单/撤销，都是项目级需求；实现前走技术选型门禁，不在业务模块临时加。

## 检查

- `check:architecture`：`domain` 不 import JWT/bcrypt。
- `check:tech`：禁止 passport 系列；`@nestjs/jwt`、bcrypt 在基线。
