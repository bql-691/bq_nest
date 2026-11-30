import { ArgumentsHost, Catch, ExceptionFilter, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { BusinessError } from '../../shared/domain/business_error.js';
import { I18n, resolveLanguage } from '../i18n/i18n.js';
import { businessErrorCatalog } from './business_error_catalog.js';
import { writeError } from './write_error.js';

@Injectable()
@Catch(BusinessError)
export class BusinessExceptionFilter implements ExceptionFilter {
  constructor(private readonly i18n: I18n) {}

  catch(exception: BusinessError, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const definition = businessErrorCatalog[exception.code];
    const language = resolveLanguage(request.headers['accept-language']);

    writeError(response, {
      status: definition.httpStatus,
      code: exception.code,
      message: this.i18n.translate(definition.messageKey, language),
      details: exception.details,
    });
  }
}
