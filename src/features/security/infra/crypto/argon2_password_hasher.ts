import { hash, verify } from '@node-rs/argon2';
import { Injectable } from '@nestjs/common';
import { IPasswordHasher } from '../../domain/i_infra/ports/i_password_hasher.js';

const options = {
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class Argon2PasswordHasher extends IPasswordHasher {
  hash(plain: string): Promise<string> {
    return hash(plain, options);
  }

  verify(plain: string, passwordHash: string): Promise<boolean> {
    return verify(passwordHash, plain);
  }
}
