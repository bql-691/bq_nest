import type { User } from '../../domain/entities/user.js';

export class UserProfileReadModel {
  constructor(
    readonly id: string,
    readonly username: string,
    readonly roles: string[],
  ) {}

  static fromEntity(user: User): UserProfileReadModel {
    return new UserProfileReadModel(user.id, user.usernameValue.value, [...user.rolesValue.values]);
  }
}
