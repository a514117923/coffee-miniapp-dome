import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateCouponTemplateDto, ClaimCouponDto } from './dto/coupon.dto';
import { RechargeDto } from './dto/recharge.dto';

@Injectable()
export class MarketingService {
  constructor(private readonly prisma: PrismaService) {}

  // ===== 优惠券 =====

  /** 获取可领取的优惠券列表 */
  async getAvailableCoupons(brandId: number | string) {
    const now = new Date();
    return this.prisma.coupon.findMany({
      where: {
        brandId: BigInt(brandId),
        startTime: { lte: now },
        endTime: { gte: now },
        status: 1,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 获取我的优惠券 */
  async getMyCoupons(userId: number | string, status?: 'AVAILABLE' | 'USED' | 'EXPIRED') {
    const now = new Date();
    const where: any = { userId: BigInt(userId) };

    if (status === 'AVAILABLE') {
      where.status = 1;
      where.coupon = { endTime: { gte: now } };
    } else if (status === 'USED') {
      where.status = 2;
    } else if (status === 'EXPIRED') {
      where.status = 1;
      where.coupon = { endTime: { lt: now } };
    }

    return this.prisma.userCoupon.findMany({
      where,
      include: { coupon: true },
      orderBy: { claimedAt: 'desc' },
    });
  }

  /** 领取优惠券 */
  async claimCoupon(userId: number | string, brandId: number | string, dto: ClaimCouponDto) {
    const coupon = await this.prisma.coupon.findFirst({
      where: { id: BigInt(dto.couponId), brandId: BigInt(brandId) },
    });
    if (!coupon) throw new NotFoundException('优惠券不存在');
    if (coupon.usedCount >= coupon.totalCount) throw new BadRequestException('优惠券已领完');

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
      if (updated.usedCount > updated.totalCount) {
        throw new BadRequestException('优惠券已领完');
      }

      return tx.userCoupon.create({
        data: {
          userId: BigInt(userId),
          couponId: coupon.id,
          status: 1,
        },
        include: { coupon: true },
      });
    });
  }

  /** 后台创建优惠券 */
  async createCoupon(brandId: number | string, dto: CreateCouponTemplateDto) {
    return this.prisma.coupon.create({
      data: {
        brandId: BigInt(brandId),
        name: dto.name,
        type: dto.type === 'FIXED' ? 1 : dto.type === 'PERCENT' ? 2 : 3,
        threshold: dto.minOrderAmount ?? 0,
        discountValue: dto.value,
        totalCount: dto.totalQuantity,
        usedCount: 0,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        status: 1,
      },
    });
  }

  /** 后台获取优惠券列表 */
  async getCouponList(brandId: number | string, page = 1, pageSize = 20) {
    const [list, total] = await Promise.all([
      this.prisma.coupon.findMany({
        where: { brandId: BigInt(brandId) },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.coupon.count({ where: { brandId: BigInt(brandId) } }),
    ]);
    return { list, total, page, pageSize };
  }

  /** 后台删除优惠券 */
  async deleteCoupon(brandId: number | string, couponId: number) {
    const coupon = await this.prisma.coupon.findFirst({
      where: { id: BigInt(couponId), brandId: BigInt(brandId) },
    });
    if (!coupon) throw new NotFoundException('优惠券不存在');
    await this.prisma.coupon.delete({ where: { id: BigInt(couponId) } });
    return { success: true };
  }

  // ===== 会员充值 =====

  /** 创建充值订单（本地模拟） */
  async createRechargeOrder(userId: number | string, brandId: number | string, dto: RechargeDto) {
    const uid = BigInt(userId);
    const bid = BigInt(brandId);

    // 找到或创建会员记录
    let member = await this.prisma.member.findUnique({ where: { userId: uid } });
    if (!member) {
      // 找默认等级
      const defaultLevel = await this.prisma.memberLevel.findFirst({
        where: { brandId: bid },
        orderBy: { minSpent: 'asc' },
      });
      member = await this.prisma.member.create({
        data: {
          userId: uid,
          levelId: defaultLevel?.id ?? BigInt(1),
          currentPoints: 0,
          totalSpent: 0,
          totalOrders: 0,
        },
      });
    }

    const bonus = this.calculateBonus(dto.amount);

    // 创建充值记录
    const rechargeRecord = await this.prisma.rechargeRecord.create({
      data: {
        memberId: member.id,
        amount: dto.amount / 100, // 分转元
        bonusAmount: bonus / 100,
        paymentMethod: 'WECHAT',
        status: 1,
      },
    });

    /**
     * 真实环境：调起微信/支付宝支付
     * const paymentResult = await this.wechatPayService.createOrder({...});
     */

    // 模拟支付成功：增加余额
    await this.prisma.$transaction(async (tx) => {
      await tx.rechargeRecord.update({
        where: { id: rechargeRecord.id },
        data: { status: 2 }, // 已完成
      });

      await tx.user.update({
        where: { id: uid },
        data: {
          balance: { increment: (dto.amount + bonus) / 100 },
          points: { increment: Math.floor(dto.amount / 100) }, // 1元=1积分
        },
      });

      await tx.member.update({
        where: { id: member.id },
        data: {
          totalSpent: { increment: dto.amount / 100 },
          currentPoints: { increment: Math.floor(dto.amount / 100) },
        },
      });
    });

    return {
      orderId: rechargeRecord.id,
      status: 'COMPLETED',
      amount: dto.amount,
      bonus,
      message: '充值成功（本地模拟）',
    };
  }

  /** 计算赠送金额（分） */
  private calculateBonus(amountCents: number): number {
    const amountYuan = amountCents / 100;
    if (amountYuan >= 500) return Math.floor(amountCents * 0.15);
    if (amountYuan >= 200) return Math.floor(amountCents * 0.1);
    if (amountYuan >= 100) return Math.floor(amountCents * 0.05);
    return 0;
  }

  /** 获取充值记录 */
  async getRechargeRecords(userId: number | string, page = 1, pageSize = 20) {
    const member = await this.prisma.member.findUnique({ where: { userId: BigInt(userId) } });
    if (!member) return { list: [], total: 0, page, pageSize };

    const [list, total] = await Promise.all([
      this.prisma.rechargeRecord.findMany({
        where: { memberId: member.id },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.rechargeRecord.count({ where: { memberId: member.id } }),
    ]);
    return { list, total, page, pageSize };
  }

  /** 获取充值统计 */
  async getRechargeStats(brandId: number | string) {
    const members = await this.prisma.member.findMany({
      where: { level: { brandId: BigInt(brandId) } },
      select: { id: true },
    });
    const memberIds = members.map((m) => m.id);

    const [totalResult, todayResult] = await Promise.all([
      this.prisma.rechargeRecord.aggregate({
        where: { memberId: { in: memberIds }, status: 2 },
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.rechargeRecord.aggregate({
        where: {
          memberId: { in: memberIds },
          status: 2,
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
        _sum: { amount: true },
      }),
    ]);

    return {
      totalAmount: totalResult._sum.amount ?? 0,
      totalOrders: totalResult._count,
      todayAmount: todayResult._sum.amount ?? 0,
    };
  }
}
