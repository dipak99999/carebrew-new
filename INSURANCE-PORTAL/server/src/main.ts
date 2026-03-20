import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import * as express from 'express';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);

  // Security
  app.use(helmet());

  // CORS (supports comma-separated origins)
  const corsOrigins = (configService.get('CORS_ORIGIN') || 'http://localhost:8004')
    .split(',').map((o: string) => o.trim());
  app.enableCors({
    origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
    credentials: true,
  });

  // Global prefix
  const apiPrefix = configService.get('API_PREFIX') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  // Versioning
  app.enableVersioning({
    type: VersioningType.URI,
  });

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global response transformer
  app.useGlobalInterceptors(new TransformInterceptor());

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
    .setTitle('Insurance Portal API')
    .setDescription(
      'CareBrew Insurance Portal - Claims Processing, Fraud Detection & Provider Verification API',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication and authorization endpoints')
    .addTag('Users', 'User management with RBAC')
    .addTag('Claims', 'Claims management and workflow')
    .addTag('Fraud Detection', 'AI-powered fraud detection system')
    .addTag('Providers', 'Provider verification and credentials')
    .addTag('Payments', 'Payment processing and reconciliation')
    .addTag('Pre-Authorization', 'Pre-authorization workflow')
    .addTag('Analytics', 'Dashboard metrics and reporting')
    .addTag('Audit', 'Audit trail and blockchain verification')
    .addTag('Compliance', 'HIPAA, SOC2, and GDPR compliance')
    .addTag('Notifications', 'Real-time notifications')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Insurance Portal API Docs',
    customfavIcon: 'https://carebrew.com/favicon.ico',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const port = configService.get('PORT') || 3001;
  await app.listen(port);

  console.log(`
    🏥 CareBrew Insurance Portal Backend
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    🚀 Server running on: http://localhost:${port}
    📝 API Documentation: http://localhost:${port}/api/docs
    🔗 API Base URL: http://localhost:${port}/${apiPrefix}
    🌍 Environment: ${configService.get('NODE_ENV')}
    💾 Database: ${configService.get('DB_DATABASE')}
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
}

bootstrap();
