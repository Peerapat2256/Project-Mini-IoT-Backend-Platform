import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. ตั้งค่า Global Prefix (ทุก API จะขึ้นต้นด้วย /api/v1)
  app.setGlobalPrefix('api/v1');

  // 2. เปิดใช้งาน Global ValidationPipe (ตรวจ DTO อัตโนมัติทุก Request)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // ตัด field แปลกปลอมที่ไม่ได้ประกาศใน DTO ทิ้ง
      forbidNonWhitelisted: true, // ถ้าส่ง field แปลกปลอมมา ให้โยน 400 Bad Request
      transform: true,            // แปลงชนิดข้อมูล (เช่น query string -> number) อัตโนมัติ
    }),
  );

  // 3. ตั้งค่า Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('Mini IoT Backend Platform API')
    .setDescription('API for managing IoT Devices and reading Telemetry from ThingsBoard')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}
void bootstrap();