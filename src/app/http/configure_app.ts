import {
  BadRequestException,
  INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';
import helmet from 'helmet';
import { BusinessExceptionFilter } from './business_exception_filter.js';
import { HttpExceptionFilter } from './http_exception_filter.js';
import { SystemExceptionFilter } from './system_exception_filter.js';
import { UnknownExceptionFilter } from './unknown_exception_filter.js';
import { I18n } from '../i18n/i18n.js';
import type { Language } from '../i18n/language.type.js';
import { ResponseInterceptor } from './response_interceptor.js';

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
  app.useGlobalInterceptors(new ResponseInterceptor(app.get(I18n)));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('bq_nest API')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const i18n = app.get(I18n);
  // Nest reverses global filters. Register the fallback first so specific handlers win.
  app.useGlobalFilters(
    new UnknownExceptionFilter(i18n),
    new HttpExceptionFilter(i18n),
    new SystemExceptionFilter(i18n),
    new BusinessExceptionFilter(i18n),
  );
  SwaggerModule.setup('docs', app, localizeDocument(document, i18n, 'zh'));
  SwaggerModule.setup('docs/zh', app, localizeDocument(document, i18n, 'zh'));
  SwaggerModule.setup('docs/en', app, localizeDocument(document, i18n, 'en'));
}

function localizeDocument(document: OpenAPIObject, i18n: I18n, language: Language): OpenAPIObject {
  const clone = structuredClone(document);
  visit(clone, i18n, language);
  return clone;
}

function visit(value: unknown, i18n: I18n, language: Language): void {
  if (Array.isArray(value)) {
    for (const item of value) visit(item, i18n, language);
    return;
  }
  if (typeof value !== 'object' || value === null) return;

  const record = value as Record<string, unknown>;
  for (const [key, child] of Object.entries(record)) {
    if ((key === 'summary' || key === 'description') && typeof child === 'string') {
      if (i18n.has(child, language)) record[key] = i18n.translate(child, language);
      continue;
    }
    visit(child, i18n, language);
  }
}
