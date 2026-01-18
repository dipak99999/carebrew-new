import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);

  // Security
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: configService.get('CORS_ORIGIN'),
    credentials: true,
  });

  // Global prefix
  const apiPrefix = configService.get('API_PREFIX') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  // Versioning
  app.enableVersioning({
    type: VersioningType.URI,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Increase payload size for file uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Patient Portal API')
    .setDescription('Patient Portal Backend API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Health Wallet', 'Medical records management')
    .addTag('Find Care', 'Provider search and discovery')
    .addTag('Treatments', 'Treatment plans and proposals')
    .addTag('Messages', 'Secure messaging and video consultations')
    .addTag('Billing', 'Billing and insurance claims')
    .addTag('Follow-up', 'Follow-up care and medications')
    .addTag('Profile', 'User profile and settings')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Patient Portal API Docs',
    customfavIcon: 'https://carebrew.com/favicon.ico',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const port = configService.get('PORT') || 3000;
  await app.listen(port);

  console.log(`
    🚀 Patient Portal Backend is running!
    📝 API Documentation: http://localhost:${port}/api/docs
    🔗 API Base URL: http://localhost:${port}/${apiPrefix}
    🌍 Environment: ${configService.get('NODE_ENV')}
  `);
}

bootstrap();
