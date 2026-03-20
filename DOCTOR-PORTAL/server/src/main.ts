import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';

async function bootstrap() {
  const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',').map(o => o.trim());
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
      credentials: true,
    },
  });

  // Security
  app.use(helmet());

  // Global API prefix
  app.setGlobalPrefix(process.env.API_PREFIX || 'api/v1');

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

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Doctor Portal API')
    .setDescription('CareBrew Doctor Portal API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Doctors', 'Doctor profile management')
    .addTag('Cases', 'Patient case management')
    .addTag('Records', 'Medical records')
    .addTag('Treatment Plans', 'Treatment plan management')
    .addTag('Clinical Notes', 'Clinical notes')
    .addTag('Appointments', 'Appointment scheduling')
    .addTag('Messages', 'Messaging system')
    .addTag('Notifications', 'Notifications')
    .addTag('Credentials', 'Doctor credentials')
    .addTag('Availability', 'Doctor availability')
    .addTag('Dashboard', 'Dashboard statistics')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`\n🚀 Doctor Portal API Server is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation available at: http://localhost:${port}/api/docs\n`);
}

bootstrap();
