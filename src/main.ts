import { NestFactory } from '@nestjs/core';
import { configureApp } from './app/bootstrap/configure_app.js';
import { AppModule } from './app/app_module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
