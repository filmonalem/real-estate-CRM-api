import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as path from 'path';
import * as fs from 'fs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Class serializer (exclude @Exclude fields)
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

 app.enableCors({
  origin: ['http://localhost:3000', 'http://localhost:3005'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});

  // Ensure upload directory exists
  const uploadDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Real Estate CRM API')
    .setDescription('Full-featured Real Estate CRM & Property Management System')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentication')
    .addTag('Users')
    .addTag('Customers')
    .addTag('Properties')
    .addTag('Reservations')
    .addTag('Transactions')
    .addTag('Dashboard')
    .addTag('Uploads')
    .addTag('Activity Logs')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = process.env.PORT || 3005;
  await app.listen(port);
  console.log(`\n🏠 Real Estate CRM running on: http://localhost:${port}`);
  console.log(`📚 Swagger docs:               http://localhost:${port}/api/docs\n`);
}

bootstrap();
