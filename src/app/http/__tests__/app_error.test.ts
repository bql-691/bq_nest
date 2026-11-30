import { AppError } from '../../../shared/domain/app_error.js';

describe('AppError', () => {
  it('carries the HTTP status and message key', () => {
    expect(AppError.notFound('project.err_not_found')).toMatchObject({
      status: 404,
      messageKey: 'project.err_not_found',
    });
    expect(AppError.conflict('project.err_version_conflict')).toMatchObject({
      status: 409,
      messageKey: 'project.err_version_conflict',
    });
    expect(AppError.unprocessable('project.err_invalid')).toMatchObject({
      status: 422,
      messageKey: 'project.err_invalid',
    });
    expect(AppError.unauthorized('security.err_unauthenticated')).toMatchObject({
      status: 401,
      messageKey: 'security.err_unauthenticated',
    });
  });
});
