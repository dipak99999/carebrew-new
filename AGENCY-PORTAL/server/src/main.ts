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

  // CORS (supports comma-separated origins)
  const corsOrigins = (configService.get('CORS_ORIGIN') || 'http://localhost:8001')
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
    .setTitle('Agency Portal API')
    .setDescription('Medical Tourism Agency Portal Backend API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication and authorization endpoints')
    .addTag('Team Members', 'Agency team management')
    .addTag('Patients', 'Patient management and journey tracking')
    .addTag('Hospitals', 'Hospital network and partnerships')
    .addTag('Treatment Requests', 'Treatment inquiry system')
    .addTag('Proposals', 'Hospital treatment proposals')
    .addTag('Scheduled Treatments', 'Confirmed bookings and checklists')
    .addTag('Documents', 'Medical and travel document storage')
    .addTag('Travel', 'Travel and logistics management')
    .addTag('Invoices', 'Invoice generation and tracking')
    .addTag('Payments', 'Payment recording')
    .addTag('Commissions', 'Commission calculation and tracking')
    .addTag('Messages', 'Real-time communication')
    .addTag('Notifications', 'Alert system')
    .addTag('Analytics', 'Business intelligence and reporting')
    .addTag('Settings', 'Agency profile and preferences')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Agency Portal API Docs',
    customfavIcon: 'https://carebrew.com/favicon.ico',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const port = configService.get('PORT') || 3001;
  await app.listen(port);

  console.log(`
    🚀 Agency Portal Backend is running!
    📝 API Documentation: http://localhost:${port}/api/docs
    🔗 API Base URL: http://localhost:${port}/${apiPrefix}
    🌍 Environment: ${configService.get('NODE_ENV')}
    💾 Database: ${configService.get('DB_DATABASE')}
  `);
}

bootstrap();
