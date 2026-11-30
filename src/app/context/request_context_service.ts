import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import type { Actor } from '../../shared/contracts/actor.js';
import type { Language } from '../i18n/language.type.js';
import type { RequestContext } from './request_context.js';

@Injectable()
export class RequestContextService {
  constructor(private readonly cls: ClsService<RequestContext>) {}

  get requestId(): string {
    return this.cls.getId();
  }

  get language(): Language {
    return this.cls.get('language') ?? 'zh';
  }

  get startedAt(): number {
    return this.cls.get('startedAt') ?? Date.now();
  }

  get actor(): Actor | undefined {
    return this.cls.get('actor');
  }

  setActor(actor: Actor): void {
    this.cls.set('actor', actor);
  }
}
