import type { Request } from 'express';
import type { Actor } from '../../shared/contracts/actor.js';

export const PRINCIPAL_READER = Symbol('PRINCIPAL_READER');

export abstract class IPrincipalReader {
  abstract resolve(request: Request): Promise<Actor>;
}
