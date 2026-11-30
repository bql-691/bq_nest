import {
  BadRequestException,
  INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import helmet from 'helmet';
import { AppExceptionFilter } from '../http/app_exception_filter.js';
import { setupSwagger } from './swagger.js';
import { I18n } from '../i18n/i18n.js';
import { RequestContextService } from '../context/request_context_service.js';
import { ResponseInterceptor } from '../http/response_interceptor.js';

export function configureApp(app: INestApplication): void {
  const origin = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  app.use(helmet());
  app.enableCors({ origin, credentials: true });
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: (issues) => new BadRequestException(issues.map((issue) => issue.message)),
    }),
  );
  const i18n = app.get(I18n);
  const requestContext = app.get(RequestContextService);
  app.useGlobalInterceptors(new ResponseInterceptor(i18n, requestContext));
  app.useGlobalFilters(new AppExceptionFilter(i18n, requestContext));
  setupSwagger(app, i18n);
}
