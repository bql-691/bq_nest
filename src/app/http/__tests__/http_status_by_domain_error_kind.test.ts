import { HttpStatus } from '@nestjs/common';
import { httpStatusByDomainErrorKind } from '../http_status_by_domain_error_kind.js';

describe('httpStatusByDomainErrorKind', () => {
  it('maps every domain error kind to an HTTP status', () => {
    expect(httpStatusByDomainErrorKind).toMatchObject({
      validation: HttpStatus.BAD_REQUEST,
      unauthenticated: HttpStatus.UNAUTHORIZED,
      forbidden: HttpStatus.FORBIDDEN,
      not_found: HttpStatus.NOT_FOUND,
      method_not_allowed: HttpStatus.METHOD_NOT_ALLOWED,
      not_acceptable: HttpStatus.NOT_ACCEPTABLE,
      request_timeout: HttpStatus.REQUEST_TIMEOUT,
      conflict: HttpStatus.CONFLICT,
      gone: HttpStatus.GONE,
      precondition_failed: HttpStatus.PRECONDITION_FAILED,
      payload_too_large: HttpStatus.PAYLOAD_TOO_LARGE,
      unsupported_media_type: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      unprocessable: HttpStatus.UNPROCESSABLE_ENTITY,
      locked: HttpStatus.LOCKED,
      rate_limited: HttpStatus.TOO_MANY_REQUESTS,
      internal: HttpStatus.INTERNAL_SERVER_ERROR,
      dependency_failed: HttpStatus.BAD_GATEWAY,
      unavailable: HttpStatus.SERVICE_UNAVAILABLE,
      dependency_timeout: HttpStatus.GATEWAY_TIMEOUT,
    });
  });
});
