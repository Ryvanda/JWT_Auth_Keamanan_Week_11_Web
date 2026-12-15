import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Security headers (X-Content-Type-Options, X-Frame-Options, CSP, dll.)
  app.use(helmet());

  // CORS terbatas hanya untuk origin frontend lokal
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN') || 'http://localhost:5173',
    credentials: true,
  });

  app.setGlobalPrefix('api');

  // Validasi DTO ketat + pembersihan properti asing (mitigasi input injection)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(configService.get<string>('PORT') || 3000);
  await app.listen(port);
  console.log(`Ryco Spices Ops API running at http://localhost:${port}/api`);
}

bootstrap();
