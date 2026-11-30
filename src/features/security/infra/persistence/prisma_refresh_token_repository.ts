import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infra/prisma/prisma_service.js';
import { RefreshToken } from '../../domain/entities/refresh_token.js';
import { IRefreshTokenRepository } from '../../domain/i_infra/repositories/i_refresh_token_repository.js';

@Injectable()
export class PrismaRefreshTokenRepository extends IRefreshTokenRepository {
  constructor(private prismaService: PrismaService) {
    super();
  }

  async save(token: RefreshToken): Promise<void> {
    await this.prismaService.refreshToken.upsert({
      where: { id: token.id },
      create: {
        id: token.id,
        userId: token.userId,
        expiresAt: token.expiresAt,
      },
      update: {
        expiresAt: token.expiresAt,
      },
    });
  }

  async findById(id: string): Promise<RefreshToken | null> {
    const row = await this.prismaService.refreshToken.findUnique({ where: { id } });
    if (!row) return null;
    return RefreshToken.restore({
      id: row.id,
      userId: row.userId,
      expiresAt: row.expiresAt,
      revokedAt: row.revokedAt,
      replacedBy: row.replacedBy,
    });
  }

  async revoke(id: string, replacedBy?: string): Promise<boolean> {
    const result = await this.prismaService.refreshToken.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date(), replacedBy: replacedBy ?? null },
    });
    return result.count === 1;
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prismaService.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
