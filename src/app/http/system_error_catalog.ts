import { HttpStatus } from '@nestjs/common';
import { SystemErrorEnum } from '../../shared/domain/system_error_enum.js';

export const systemErrorCatalog: Record<
  SystemErrorEnum,
  { httpStatus: HttpStatus; messageKey: string }
> = {
  [SystemErrorEnum.Internal]: {
    httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
    messageKey: 'common.http_internal_server_error',
  },
  [SystemErrorEnum.DependencyFailed]: {
    httpStatus: HttpStatus.BAD_GATEWAY,
    messageKey: 'common.http_bad_gateway',
  },
  [SystemErrorEnum.Unavailable]: {
    httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
    messageKey: 'common.http_service_unavailable',
  },
  [SystemErrorEnum.DependencyTimeout]: {
    httpStatus: HttpStatus.GATEWAY_TIMEOUT,
    messageKey: 'common.http_gateway_timeout',
  },
};
