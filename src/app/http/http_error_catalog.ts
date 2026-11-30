import { HttpStatus } from '@nestjs/common';

export const httpErrorCatalog: Record<number, { code: string; messageKey: string }> = {
  [HttpStatus.BAD_REQUEST]: { code: 'http.bad_request', messageKey: 'common.http_bad_request' },
  [HttpStatus.UNAUTHORIZED]: {
    code: 'http.unauthorized',
    messageKey: 'common.http_unauthorized',
  },
  [HttpStatus.FORBIDDEN]: { code: 'http.forbidden', messageKey: 'common.http_forbidden' },
  [HttpStatus.NOT_FOUND]: { code: 'http.not_found', messageKey: 'common.http_not_found' },
  [HttpStatus.METHOD_NOT_ALLOWED]: {
    code: 'http.method_not_allowed',
    messageKey: 'common.http_method_not_allowed',
  },
  [HttpStatus.NOT_ACCEPTABLE]: {
    code: 'http.not_acceptable',
    messageKey: 'common.http_not_acceptable',
  },
  [HttpStatus.REQUEST_TIMEOUT]: {
    code: 'http.request_timeout',
    messageKey: 'common.http_request_timeout',
  },
  [HttpStatus.CONFLICT]: { code: 'http.conflict', messageKey: 'common.http_conflict' },
  [HttpStatus.GONE]: { code: 'http.gone', messageKey: 'common.http_gone' },
  [HttpStatus.PRECONDITION_FAILED]: {
    code: 'http.precondition_failed',
    messageKey: 'common.http_precondition_failed',
  },
  [HttpStatus.PAYLOAD_TOO_LARGE]: {
    code: 'http.payload_too_large',
    messageKey: 'common.http_payload_too_large',
  },
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: {
    code: 'http.unsupported_media_type',
    messageKey: 'common.http_unsupported_media_type',
  },
  [HttpStatus.UNPROCESSABLE_ENTITY]: {
    code: 'http.unprocessable',
    messageKey: 'common.http_unprocessable',
  },
  [HttpStatus.LOCKED]: { code: 'http.locked', messageKey: 'common.http_locked' },
  [HttpStatus.TOO_MANY_REQUESTS]: {
    code: 'http.too_many_requests',
    messageKey: 'common.http_too_many_requests',
  },
  [HttpStatus.INTERNAL_SERVER_ERROR]: {
    code: 'http.internal',
    messageKey: 'common.http_internal_server_error',
  },
  [HttpStatus.BAD_GATEWAY]: {
    code: 'http.bad_gateway',
    messageKey: 'common.http_bad_gateway',
  },
  [HttpStatus.SERVICE_UNAVAILABLE]: {
    code: 'http.service_unavailable',
    messageKey: 'common.http_service_unavailable',
  },
  [HttpStatus.GATEWAY_TIMEOUT]: {
    code: 'http.gateway_timeout',
    messageKey: 'common.http_gateway_timeout',
  },
};
