import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController, OrderAdminController } from './order.controller';

@Module({
  controllers: [OrderController, OrderAdminController],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
