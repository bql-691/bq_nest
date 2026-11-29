# 认证与 JWT

## 固定

- 访问凭证用 `@nestjs/jwt`。
- 口令用 **Argon2id**（`@node-rs/argon2`，OWASP 参数：m=19456、t=2、p=1）。
- access token 短期（默认 `15m`），refresh token 默认 `7d`，每次刷新轮换并撤销旧 token。
- 密钥分开：`JWT_SECRET` 签 access，`JWT_REFRESH_SECRET` 签 refresh；不共用。
- 校验 `iss`、`aud`、`alg`：`JWT_ISSUER`、`JWT_AUDIENCE`、`JWT_ALGORITHM`。
- access payload 只放 `sub`、`username`、`roles`、`typ=access`；不放口令、邮箱、权限明细。
- refresh payload 只放 `sub`、`typ=refresh` 和 `jti`；`jti` 对应数据库 `RefreshToken.id`。
- 全局 `AuthGuard` 校验 Bearer；`JwtPrincipalReader` 查用户并构造 `Actor`。
- 公开路由用 `@Public()`；其余默认需要登录。

## 规则

- 不用 passport、passport-jwt、`@nestjs/passport`；它们是禁止依赖。
- 不手写 JWT 签名/验签；不自己实现密码哈希。
- 密钥不写进代码、日志、测试快照；e2e 用测试专用 secret。
- 用户不存在、签名无效、缺 token、token 类型不对统一返回 401；不泄露具体原因。
- refresh token 存在数据库；登出、改密、撤销时失效；轮换失败不能复用旧 token。
- `Actor` 是跨模块契约；security 不把 `User` 聚合暴露给其他模块。
- 刷新 token 存 `RefreshToken` 表；不把 refresh token 当 access token 使用。
- 需要 session、OIDC、MFA、API key 时，评估 `@nestjs/authentication`（opt-in，0.x），不直接替换当前 JWT。

## 环境

| 键                            | 作用                      |
| ----------------------------- | ------------------------- |
| `JWT_SECRET`                  | access token 密钥         |
| `JWT_REFRESH_SECRET`          | refresh token 密钥        |
| `JWT_ACCESS_EXPIRES_IN`       | access 有效期，默认 `15m` |
| `JWT_REFRESH_EXPIRES_IN`      | refresh 有效期，默认 `7d` |
| `JWT_ISSUER` / `JWT_AUDIENCE` | iss / aud                 |
| `JWT_ALGORITHM`               | 默认 `HS256`              |

## 检查

- `check:architecture`：`domain` 不 import JWT/Argon2。
- `check:tech`：禁止 passport 系列、bcrypt；`@nestjs/jwt`、`@node-rs/argon2` 在基线。
