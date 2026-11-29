import type { RefreshToken } from '../../entities/refresh_token.js';

export abstract class IRefreshTokenRepository {
  abstract save(token: RefreshToken): Promise<void>;
  abstract findById(id: string): Promise<RefreshToken | null>;
  abstract revoke(id: string, replacedBy?: string): Promise<boolean>;
  abstract revokeAllForUser(userId: string): Promise<void>;
}
