import { Global, Module } from '@nestjs/common';
import { ThingsboardService } from './thingsboard.service';

@Global()
@Module({
  providers: [ThingsboardService],
  exports: [ThingsboardService]
})
export class ThingsboardModule { }
