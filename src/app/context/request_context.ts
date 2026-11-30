import type { ClsStore } from 'nestjs-cls';
import type { Actor } from '../../shared/contracts/actor.js';
import type { Language } from '../i18n/language.type.js';

export interface RequestContext extends ClsStore {
  language: Language;
  startedAt: number;
  actor?: Actor;
}
