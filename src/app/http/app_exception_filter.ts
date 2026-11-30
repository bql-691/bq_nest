import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Injectable,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { AppError } from '../../shared/domain/app_error.js';
import { I18n } from '../i18n/i18n.js';
import { RequestContextService } from '../context/request_context_service.js';
import { httpMessageKeyByStatus } from './http_message_key_by_status.js';
import { writeError } from './write_error.js';

@Injectable()
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  constructor(
    private readonly i18n: I18n,
    private readonly requestContext: RequestContextService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const language = this.requestContext.language;

    if (exception instanceof AppError) {
      writeError(response, {
        status: exception.status,
        message: this.i18n.translate(exception.messageKey, language),
        details: exception.details,
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const rawMessage = exceptionMessage(exception);
      const parts = rawMessage.split('; ');
      const message =
        parts.length > 0 && parts.every((part) => this.i18n.has(part, language))
          ? this.i18n.translateMessage(rawMessage, language)
          : this.i18n.translate(httpMessageKeyByStatus[status] ?? 'common.http_error', language);
      writeError(response, { status, message });
      return;
    }

    this.logger.error(exception);
    writeError(response, {
      status: 500,
      message: this.i18n.translate('common.server_error', language),
    });
  }
}

function exceptionMessage(exception: HttpException): string {
  const raw = exception.getResponse();
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object' && raw && 'message' in raw) {
    const message = raw.message;
    if (Array.isArray(message)) return message.map(String).join('; ');
    if (typeof message === 'string') return message;
  }
  return exception.message;
}
