import type { DomainErrorKind } from '../../shared/domain/domain_error_kind.type.js';

export const statusByDomainErrorKind: Record<DomainErrorKind, number> = {
  validation: 400,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
};
