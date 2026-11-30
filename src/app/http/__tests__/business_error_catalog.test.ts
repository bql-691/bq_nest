import { HttpStatus } from '@nestjs/common';
import { BusinessErrorEnum } from '../../../shared/domain/business_error_enum.js';
import { businessErrorCatalog } from '../business_error_catalog.js';

describe('businessErrorCatalog', () => {
  it('defines every business error', () => {
    expect(Object.keys(businessErrorCatalog).sort()).toEqual(
      Object.values(BusinessErrorEnum).sort(),
    );
  });

  it('uses 4xx statuses for business failures', () => {
    expect(businessErrorCatalog[BusinessErrorEnum.SecurityInvalidCredentials]).toEqual({
      httpStatus: HttpStatus.UNAUTHORIZED,
      messageKey: 'security.err_invalid_credentials',
    });
    expect(businessErrorCatalog[BusinessErrorEnum.SecurityUsernameExists]).toEqual({
      httpStatus: HttpStatus.CONFLICT,
      messageKey: 'security.err_username_exists',
    });
    expect(businessErrorCatalog[BusinessErrorEnum.ProjectNotFound]).toEqual({
      httpStatus: HttpStatus.NOT_FOUND,
      messageKey: 'project.err_not_found',
    });
    expect(businessErrorCatalog[BusinessErrorEnum.ProjectVersionConflict]).toEqual({
      httpStatus: HttpStatus.CONFLICT,
      messageKey: 'project.err_version_conflict',
    });
    expect(businessErrorCatalog[BusinessErrorEnum.ProjectInvalid]).toEqual({
      httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
      messageKey: 'project.err_invalid',
    });
  });
});
