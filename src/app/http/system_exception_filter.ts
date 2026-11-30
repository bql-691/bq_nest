import { ArgumentsHost, Catch, ExceptionFilter, Injectable, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { SystemError } from '../../shared/domain/system_error.js';
import { I18n, resolveLanguage } from '../i18n/i18n.js';
import { systemErrorCatalog } from './system_error_catalog.js';
import { writeError } from './write_error.js';

@Injectable()
@Catch(SystemError)
export class SystemExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(SystemExceptionFilter.name);

  constructor(private readonly i18n: I18n) {}

  catch(exception: SystemError, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const definition = systemErrorCatalog[exception.code];
    const language = resolveLanguage(request.headers['accept-language']);

    this.logger.error(exception);
    writeError(response, {
      status: definition.httpStatus,
      code: exception.code,
      message: this.i18n.translate(definition.messageKey, language),
      details: exception.details,
    });
  }
}
