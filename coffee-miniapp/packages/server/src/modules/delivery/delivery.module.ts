import { Module } from '@nestjs/common';
import { DeliveryController } from './delivery.controller';
import { DeliveryService } from './delivery.service';
import { MeituanDeliveryAdapter } from './adapters/meituan-delivery.adapter';
import { SelfDeliveryAdapter } from './adapters/self-delivery.adapter';

@Module({
  controllers: [DeliveryController],
  providers: [DeliveryService, MeituanDeliveryAdapter, SelfDeliveryAdapter],
  exports: [DeliveryService],
})
export class DeliveryModule {}
