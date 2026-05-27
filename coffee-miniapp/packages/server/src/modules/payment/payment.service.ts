import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma.service';
import { IPaymentStrategy } from './strategies/payment-strategy.interface';
import { WechatPayMockStrategy } from './strategies/wechat-pay.strategy';
import { AlipayMockStrategy } from './strategies/alipay.strategy';
import { BalancePayStrategy } from './strategies/balance-pay.strategy';
import * as nanoid from 'nanoid';

@Injectable()
export class PaymentService {
  private strategies: Map<string, IPaymentStrategy> = new Map();

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private wechatPayMock: WechatPayMockStrategy,
    private alipayMock: AlipayMockStrategy,
    private balancePay: BalancePayStrategy,
  ) {
    // 注册支付策略
    // ⚠️ 模拟模式：使用模拟策略；生产环境切换为真实策略
    this.strategies.set('wechat', wechatPayMock);
    this.strategies.set('alipay', alipayMock);
    this.strategies.set('balance', balancePay);
  }

  /** 创建支付 */
  async createPayment(userId: string, brandId: string, data: { orderId: string; paymentMethod: string }) {
    const order = await this.prisma.order.findFirst({
      where: { id: BigInt(data.orderId), userId: BigInt(userId), status: 1 },
    });
    if (!order) throw new Error('订单不存在或已支付');

    const methodKey = data.paymentMethod.toLowerCase();
    const strategy = this.strategies.get(methodKey);
    if (!strategy) throw new Error(`不支持的支付方式: ${data.paymentMethod}`);

    // 创建支付记录
    const paymentNo = `PAY${Date.now()}${nanoid.nanoid(4)}`;
    const payment = await this.prisma.payment.create({
      data: {
        orderId: order.id,
        paymentNo,
        paymentMethod: data.paymentMethod,
        amount: order.payAmount,
        status: 1,
      },
    });

    // 调用支付策略
    const params: any = {
      orderId: order.id.toString(),
      amount: Number(order.payAmount),
      orderNo: order.orderNo,
      brandId,
    };
    if (data.paymentMethod === 'balance') params.userId = userId;

    const result = await strategy.createPayment(params);

    if (result.success) {
      // 模拟支付：直接标记为支付成功
      await this.handlePaymentSuccess(payment.id, result.thirdPartyNo);
    }

    return {
      paymentId: payment.id.toString(),
      paymentNo,
      paymentMethod: data.paymentMethod,
      amount: Number(order.payAmount),
      status: result.success ? 2 : 1,
      thirdPartyNo: result.thirdPartyNo,
      payUrl: result.payUrl,
    };
  }

  /** 支付成功处理 */
  async handlePaymentSuccess(paymentId: bigint, thirdPartyNo: string) {
    const payment = await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: 2, thirdPartyNo, paidAt: new Date() },
      include: { order: true },
    });

    // 更新订单状态为已支付/待制作
    await this.prisma.order.update({
      where: { id: payment.orderId },
      data: { status: 2, paidAt: new Date() },
    });

    // 标记优惠券为已使用
    if (payment.order.couponId) {
      await this.prisma.userCoupon.updateMany({
        where: {
          userId: payment.order.userId,
          couponId: payment.order.couponId,
          status: 1,
        },
        data: { status: 2, usedAt: new Date() },
      });
    }
  }
}
