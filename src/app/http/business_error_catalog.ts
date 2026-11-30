import { HttpStatus } from '@nestjs/common';
import { BusinessErrorEnum } from '../../shared/domain/business_error_enum.js';

export const businessErrorCatalog: Record<
  BusinessErrorEnum,
  { httpStatus: HttpStatus; messageKey: string }
> = {
  [BusinessErrorEnum.SecurityUsernameTooShort]: {
    httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
    messageKey: 'security.err_username_length',
  },
  [BusinessErrorEnum.SecurityPasswordTooShort]: {
    httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
    messageKey: 'security.err_password_length',
  },
  [BusinessErrorEnum.SecurityPasswordMismatch]: {
    httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
    messageKey: 'security.err_password_mismatch',
  },
  [BusinessErrorEnum.SecurityUsernameExists]: {
    httpStatus: HttpStatus.CONFLICT,
    messageKey: 'security.err_username_exists',
  },
  [BusinessErrorEnum.SecurityInvalidCredentials]: {
    httpStatus: HttpStatus.UNAUTHORIZED,
    messageKey: 'security.err_invalid_credentials',
  },
  [BusinessErrorEnum.SecurityUnauthenticated]: {
    httpStatus: HttpStatus.UNAUTHORIZED,
    messageKey: 'security.err_unauthenticated',
  },
  [BusinessErrorEnum.SecuritySessionExpired]: {
    httpStatus: HttpStatus.UNAUTHORIZED,
    messageKey: 'security.err_session_expired',
  },
  [BusinessErrorEnum.SecurityRoleEmpty]: {
    httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
    messageKey: 'security.err_role_empty',
  },
  [BusinessErrorEnum.ProjectNotFound]: {
    httpStatus: HttpStatus.NOT_FOUND,
    messageKey: 'project.err_not_found',
  },
  [BusinessErrorEnum.ProjectInvalid]: {
    httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
    messageKey: 'project.err_invalid',
  },
  [BusinessErrorEnum.ProjectNameEmpty]: {
    httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
    messageKey: 'project.err_name_empty',
  },
  [BusinessErrorEnum.ProjectShapeDuplicate]: {
    httpStatus: HttpStatus.UNPROCESSABLE_ENTITY,
    messageKey: 'project.err_shape_duplicate',
  },
  [BusinessErrorEnum.ProjectVersionConflict]: {
    httpStatus: HttpStatus.CONFLICT,
    messageKey: 'project.err_version_conflict',
  },
};
