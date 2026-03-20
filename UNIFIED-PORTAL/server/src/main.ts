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

  app.use(helmet());

  // CORS
  const corsOrigins = (configService.get('CORS_ORIGIN') || 'http://localhost:8010')
    .split(',').map((o: string) => o.trim());
  app.enableCors({
    origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
    credentials: true,
  });

  const apiPrefix = configService.get('API_PREFIX') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  app.enableVersioning({ type: VersioningType.URI });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Unified Healthcare Portal API')
    .setDescription('CareBrew+ Unified Portal — Doctor + Hospital Admin + Hospital Management')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT', name: 'JWT', description: 'Enter JWT token', in: 'header' }, 'JWT-auth')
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
    .addTag('Cases', 'Patient Case Management (Doctor)')
    .addTag('Appointments', 'Appointment Scheduling (Doctor)')
    .addTag('Messages', 'Messaging System (Doctor)')
    .addTag('Credentials', 'Doctor Credentials (Doctor)')
    .addTag('Availability', 'Doctor Availability (Doctor)')
    .addTag('Dashboard', 'Dashboard Statistics (Doctor)')
    .addTag('Clinical Notes', 'Clinical Notes (Doctor)')
    .addTag('Storage', 'File Storage')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Unified Portal API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
    swaggerOptions: { persistAuthorization: true, tagsSorter: 'alpha', operationsSorter: 'alpha' },
  });

  const port = configService.get('PORT') || 3010;
  await app.listen(port);

  console.log(`
    ======================================
    Unified Healthcare Portal Backend
    ======================================
    API Docs:    http://localhost:${port}/api/docs
    API Base:    http://localhost:${port}/${apiPrefix}
    Environment: ${configService.get('NODE_ENV')}
    Databases:   ${configService.get('DB_DATABASE')}, ${configService.get('DOCTOR_DB_DATABASE') || 'carebrew_doctor'}
    ======================================
  `);
}

bootstrap();
