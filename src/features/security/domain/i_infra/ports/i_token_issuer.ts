import type { User } from '../../entities/user.js';
import type { IssuedTokens } from './issued_tokens.type.js';
import type { RefreshTokenPayload } from './refresh_token_payload.type.js';

export abstract class ITokenIssuer {
  abstract issue(user: User): Promise<IssuedTokens>;
  abstract verifyRefresh(token: string): Promise<RefreshTokenPayload>;
}
