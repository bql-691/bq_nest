import type { User } from '../../entities/user.js';

export abstract class TokenIssuer {
  abstract issue(user: User): Promise<string>;
}
