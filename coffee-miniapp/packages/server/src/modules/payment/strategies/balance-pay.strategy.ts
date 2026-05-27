import { Injectable, BadRequestException } from '@nestjs/common';
import { IPaymentStrategy, IPaymentResult } from './payment-strategy.interface';
import { PrismaService } from '../../../common/prisma.service';

/**
 * 余额支付策略
 * 扣减用户余额，无需第三方对接
 */
@Injectable()
export class BalancePayStrategy implements IPaymentStrategy {
  constructor(private prisma: PrismaService) {}

  async createPayment(params: { orderId: string; amount: number; orderNo: string; brandId: string; userId?: string }): Promise<IPaymentResult> {
    if (!params.userId) throw new BadRequestException('余额支付需要用户ID');

    const user = await this.prisma.user.findUnique({
      where: { id: BigInt(params.userId) },
    });

    if (!user) throw new BadRequestException('用户不存在');
    if (Number(user.balance) < params.amount) throw new BadRequestException('余额不足');

    // 扣减余额
    await this.prisma.user.update({
      where: { id: BigInt(params.userId) },
      data: { balance: { decrement: params.amount } },
    });

    console.log(`[余额支付] 扣减¥${params.amount}, 剩余¥${Number(user.balance) - params.amount}`);

    return {
      success: true,
      paymentNo: `BALANCE_${Date.now()}`,
      thirdPartyNo: `BAL_${params.userId}_${Date.now()}`,
    };
  }

  async verifyCallback(data: any) {
    // 余额支付无需回调验证
    return { success: true, orderNo: data.orderNo, thirdPartyNo: '', amount: data.amount };
  }

  async refund(params: { paymentNo: string; amount: number; userId?: string; reason?: string }) {
    if (!params.userId) throw new BadRequestException('退款需要用户ID');

    // 退还余额
    await this.prisma.user.update({
      where: { id: BigInt(params.userId) },
      data: { balance: { increment: params.amount } },
    });

    return { success: true, refundNo: `BAL_REFUND_${Date.now()}` };
  }
}
