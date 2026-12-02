import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './modules/health/health.module';
import { DevicesModule } from './modules/devices/devices.module';
import { PrismaModule } from './prisma/prisma.module';
import { ThingsboardModule } from './core/thingsboard/thingsboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
    }),
    HealthModule,
    DevicesModule,
    PrismaModule,
    ThingsboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }