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

  // Security - HTTP headers
  app.use(helmet());

  // CORS - Cross-origin resource sharing (supports comma-separated origins)
  const corsOrigins = (configService.get('CORS_ORIGIN') || 'http://localhost:8003')
    .split(',').map((o: string) => o.trim());
  app.enableCors({
    origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
    credentials: true,
  });

  // Global prefix for all routes
  const apiPrefix = configService.get('API_PREFIX') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  // API Versioning
  app.enableVersioning({
    type: VersioningType.URI,
  });

  // Global validation pipe for request DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if unknown properties are present
      transform: true, // Automatically transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Automatically convert types
      },
    }),
  );

  // Increase payload size for file uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Swagger API Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Hospital Admin Portal API')
    .setDescription('Hospital Admin Backend API Documentation - CareBrew+')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Authentication & Authorization')
    .addTag('Users', 'User & Staff Management')
    .addTag('Roles', 'Roles & Permissions (RBAC)')
    .addTag('Patients', 'Patient Management')
    .addTag('Doctors', 'Doctor Profiles & Verification')
    .addTag('Treatments', 'Treatment Proposals & Management')
    .addTag('Billing', 'Invoices, Payments & Insurance Claims')
    .addTag('Compliance', 'Credentials & Certifications')
    .addTag('Records', 'Medical Records & Documents')
    .addTag('Analytics', 'Reports & Dashboards')
    .addTag('Settings', 'Hospital Configuration')
    .addTag('Notifications', 'Notification System')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Hospital Admin API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = configService.get('PORT') || 4000;
  await app.listen(port);

  console.log(`
    🏥 Hospital Admin Portal Backend is running!
    📝 API Documentation: http://localhost:${port}/api/docs
    🔗 API Base URL: http://localhost:${port}/${apiPrefix}
    🌍 Environment: ${configService.get('NODE_ENV')}
    🗄️  Database: ${configService.get('DB_DATABASE')}
  `);
}

bootstrap();
