import { HttpStatus } from '@nestjs/common';
import { httpMessageKeyByStatus } from '../http_message_key_by_status.js';

describe('httpMessageKeyByStatus', () => {
  it('covers the common framework HTTP statuses', () => {
    expect(httpMessageKeyByStatus).toMatchObject({
      [HttpStatus.BAD_REQUEST]: 'common.http_bad_request',
      [HttpStatus.UNAUTHORIZED]: 'common.http_unauthorized',
      [HttpStatus.FORBIDDEN]: 'common.http_forbidden',
      [HttpStatus.NOT_FOUND]: 'common.http_not_found',
      [HttpStatus.METHOD_NOT_ALLOWED]: 'common.http_method_not_allowed',
      [HttpStatus.REQUEST_TIMEOUT]: 'common.http_request_timeout',
      [HttpStatus.CONFLICT]: 'common.http_conflict',
      [HttpStatus.TOO_MANY_REQUESTS]: 'common.http_too_many_requests',
      [HttpStatus.INTERNAL_SERVER_ERROR]: 'common.http_internal_server_error',
      [HttpStatus.BAD_GATEWAY]: 'common.http_bad_gateway',
      [HttpStatus.SERVICE_UNAVAILABLE]: 'common.http_service_unavailable',
      [HttpStatus.GATEWAY_TIMEOUT]: 'common.http_gateway_timeout',
    });
  });
});
