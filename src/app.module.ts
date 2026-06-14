import { Module } from '@nestjs/common';
import { BRNRestController } from './controller/BRNRestController';
import { BRNService } from './service/BRNService';

@Module({
  controllers: [BRNRestController],
  providers: [BRNService],
})
export class AppModule {}
