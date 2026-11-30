import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../app/prisma/prisma_service.js';
import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import { User } from '../../domain/entities/user.js';
import { IUserRepository } from '../../domain/i_infra/repositories/i_user_repository.js';

@Injectable()
export class PrismaUserRepository extends IUserRepository {
  constructor(private prismaService: PrismaService) {
    super();
  }

  async findByUsername(username: string): Promise<User | null> {
    const record = await this.prismaService.user.findUnique({ where: { username } });
    return record ? toDomain(record) : null;
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.prismaService.user.findUnique({ where: { id } });
    return record ? toDomain(record) : null;
  }

  async save(user: User): Promise<void> {
    const roles = JSON.stringify(user.rolesValue.values);
    try {
      await this.prismaService.user.upsert({
        where: { id: user.id },
        create: {
          id: user.id,
          username: user.usernameValue.value,
          passwordHash: user.passwordHashValue.value,
          roles,
        },
        update: {
          username: user.usernameValue.value,
          passwordHash: user.passwordHashValue.value,
          roles,
        },
      });
    } catch (error) {
      if (isUniqueConflict(error)) {
        throw new DomainError(DomainErrorEnum.Conflict, 'security.err_username_exists');
      }
      throw error;
    }
  }
}

function toDomain(record: {
  id: string;
  username: string;
  passwordHash: string;
  roles: string;
}): User {
  return User.restore({
    id: record.id,
    username: record.username,
    passwordHash: record.passwordHash,
    roles: parseRoles(record.roles),
  });
}

function parseRoles(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
  } catch {
    return ['user'];
  }
  return ['user'];
}

function isUniqueConflict(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
