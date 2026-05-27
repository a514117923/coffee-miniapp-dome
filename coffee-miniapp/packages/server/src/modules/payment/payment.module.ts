import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { WechatPayMockStrategy } from './strategies/wechat-pay.strategy';
import { AlipayMockStrategy } from './strategies/alipay.strategy';
import { BalancePayStrategy } from './strategies/balance-pay.strategy';

@Module({
  controllers: [PaymentController],
  providers: [PaymentService, WechatPayMockStrategy, AlipayMockStrategy, BalancePayStrategy],
  exports: [PaymentService],
})
export class PaymentModule {}
