import { HttpStatus } from '@nestjs/common';
import { SystemErrorEnum } from '../../../shared/domain/system_error_enum.js';
import { systemErrorCatalog } from '../system_error_catalog.js';

describe('systemErrorCatalog', () => {
  it('defines every system error', () => {
    expect(Object.keys(systemErrorCatalog).sort()).toEqual(Object.values(SystemErrorEnum).sort());
  });

  it('uses 5xx statuses', () => {
    expect(systemErrorCatalog[SystemErrorEnum.Internal].httpStatus).toBe(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(systemErrorCatalog[SystemErrorEnum.DependencyFailed].httpStatus).toBe(
      HttpStatus.BAD_GATEWAY,
    );
    expect(systemErrorCatalog[SystemErrorEnum.Unavailable].httpStatus).toBe(
      HttpStatus.SERVICE_UNAVAILABLE,
    );
    expect(systemErrorCatalog[SystemErrorEnum.DependencyTimeout].httpStatus).toBe(
      HttpStatus.GATEWAY_TIMEOUT,
    );
  });
});
