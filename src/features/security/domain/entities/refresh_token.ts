export class RefreshToken {
  private constructor(
    readonly id: string,
    readonly userId: string,
    readonly expiresAt: Date,
    readonly revokedAt: Date | null = null,
    readonly replacedBy: string | null = null,
  ) {}

  static issue(input: { id: string; userId: string; expiresAt: Date }): RefreshToken {
    return new RefreshToken(input.id, input.userId, input.expiresAt);
  }

  static restore(input: {
    id: string;
    userId: string;
    expiresAt: Date;
    revokedAt: Date | null;
    replacedBy: string | null;
  }): RefreshToken {
    return new RefreshToken(
      input.id,
      input.userId,
      input.expiresAt,
      input.revokedAt,
      input.replacedBy,
    );
  }

  isActive(now: number): boolean {
    return this.revokedAt === null && this.expiresAt.getTime() > now;
  }
}
