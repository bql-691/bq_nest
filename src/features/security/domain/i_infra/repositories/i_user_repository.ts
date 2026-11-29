import type { User } from '../../entities/user.js';

export abstract class IUserRepository {
  abstract findByUsername(username: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
  abstract save(user: User): Promise<void>;
}
