import { hash, verify } from '@node-rs/argon2';
import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../../domain/i_infra/ports/password_hasher.js';

const options = {
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class Argon2PasswordHasher extends PasswordHasher {
  hash(plain: string): Promise<string> {
    return hash(plain, options);
  }

  verify(plain: string, passwordHash: string): Promise<boolean> {
    return verify(passwordHash, plain);
  }
}
