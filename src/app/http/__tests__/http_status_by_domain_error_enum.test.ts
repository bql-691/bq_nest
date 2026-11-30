import { HttpStatus } from '@nestjs/common';
import { DomainErrorEnum } from '../../../shared/domain/domain_error_enum.js';
import { httpStatusByDomainErrorEnum } from '../http_status_by_domain_error_enum.js';

describe('httpStatusByDomainErrorEnum', () => {
  it('maps every domain error enum to an HTTP status', () => {
    expect(httpStatusByDomainErrorEnum).toEqual({
      [DomainErrorEnum.Validation]: HttpStatus.BAD_REQUEST,
      [DomainErrorEnum.Unauthenticated]: HttpStatus.UNAUTHORIZED,
      [DomainErrorEnum.Forbidden]: HttpStatus.FORBIDDEN,
      [DomainErrorEnum.NotFound]: HttpStatus.NOT_FOUND,
      [DomainErrorEnum.MethodNotAllowed]: HttpStatus.METHOD_NOT_ALLOWED,
      [DomainErrorEnum.NotAcceptable]: HttpStatus.NOT_ACCEPTABLE,
      [DomainErrorEnum.RequestTimeout]: HttpStatus.REQUEST_TIMEOUT,
      [DomainErrorEnum.Conflict]: HttpStatus.CONFLICT,
      [DomainErrorEnum.Gone]: HttpStatus.GONE,
      [DomainErrorEnum.PreconditionFailed]: HttpStatus.PRECONDITION_FAILED,
      [DomainErrorEnum.PayloadTooLarge]: HttpStatus.PAYLOAD_TOO_LARGE,
      [DomainErrorEnum.UnsupportedMediaType]: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      [DomainErrorEnum.Unprocessable]: HttpStatus.UNPROCESSABLE_ENTITY,
      [DomainErrorEnum.Locked]: HttpStatus.LOCKED,
      [DomainErrorEnum.RateLimited]: HttpStatus.TOO_MANY_REQUESTS,
      [DomainErrorEnum.Internal]: HttpStatus.INTERNAL_SERVER_ERROR,
      [DomainErrorEnum.DependencyFailed]: HttpStatus.BAD_GATEWAY,
      [DomainErrorEnum.Unavailable]: HttpStatus.SERVICE_UNAVAILABLE,
      [DomainErrorEnum.DependencyTimeout]: HttpStatus.GATEWAY_TIMEOUT,
    });
  });
});
