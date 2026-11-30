import { HttpStatus } from '@nestjs/common';

export const httpMessageKeyByStatus: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'common.http_bad_request',
  [HttpStatus.UNAUTHORIZED]: 'common.http_unauthorized',
  [HttpStatus.FORBIDDEN]: 'common.http_forbidden',
  [HttpStatus.NOT_FOUND]: 'common.http_not_found',
  [HttpStatus.METHOD_NOT_ALLOWED]: 'common.http_method_not_allowed',
  [HttpStatus.NOT_ACCEPTABLE]: 'common.http_not_acceptable',
  [HttpStatus.REQUEST_TIMEOUT]: 'common.http_request_timeout',
  [HttpStatus.CONFLICT]: 'common.http_conflict',
  [HttpStatus.GONE]: 'common.http_gone',
  [HttpStatus.PRECONDITION_FAILED]: 'common.http_precondition_failed',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'common.http_payload_too_large',
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'common.http_unsupported_media_type',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'common.http_unprocessable',
  [HttpStatus.LOCKED]: 'common.http_locked',
  [HttpStatus.TOO_MANY_REQUESTS]: 'common.http_too_many_requests',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'common.http_internal_server_error',
  [HttpStatus.BAD_GATEWAY]: 'common.http_bad_gateway',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'common.http_service_unavailable',
  [HttpStatus.GATEWAY_TIMEOUT]: 'common.http_gateway_timeout',
};
