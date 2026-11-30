import { ArgumentsHost, Catch, ExceptionFilter, Injectable, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { I18n, resolveLanguage } from '../i18n/i18n.js';
import { writeError } from './write_error.js';

@Injectable()
@Catch()
export class UnknownExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(UnknownExceptionFilter.name);

  constructor(private readonly i18n: I18n) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const language = resolveLanguage(request.headers['accept-language']);

    this.logger.error(exception);
    writeError(response, {
      status: 500,
      code: 'system.internal',
      message: this.i18n.translate('common.http_internal_server_error', language),
    });
  }
}
