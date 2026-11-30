import { HttpStatus } from '@nestjs/common';
import { httpErrorCatalog } from '../http_error_catalog.js';

describe('httpErrorCatalog', () => {
  it('defines framework HTTP errors', () => {
    expect(httpErrorCatalog[HttpStatus.BAD_REQUEST]).toEqual({
      code: 'http.bad_request',
      messageKey: 'common.http_bad_request',
    });
    expect(httpErrorCatalog[HttpStatus.NOT_FOUND]).toEqual({
      code: 'http.not_found',
      messageKey: 'common.http_not_found',
    });
    expect(httpErrorCatalog[HttpStatus.TOO_MANY_REQUESTS]).toEqual({
      code: 'http.too_many_requests',
      messageKey: 'common.http_too_many_requests',
    });
    expect(httpErrorCatalog[HttpStatus.INTERNAL_SERVER_ERROR]).toEqual({
      code: 'http.internal',
      messageKey: 'common.http_internal_server_error',
    });
  });
});
