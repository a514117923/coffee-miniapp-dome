import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /** 获取数据概览 */
  async getOverview(brandId: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // status: 1=待支付 2=已支付/待制作 3=制作中 4=已完成 5=已取消
    const activeStatus = { in: [2, 3, 4] }; // 非取消且非待支付

    const [
      todayOrders,
      todayRevenue,
      yesterdayRevenue,
      monthRevenue,
      totalProducts,
      totalUsers,
      pendingOrders,
    ] = await Promise.all([
      this.prisma.order.count({
        where: { brandId, createdAt: { gte: today }, status: activeStatus },
      }),
      this.prisma.order.aggregate({
        where: { brandId, createdAt: { gte: today }, status: activeStatus },
        _sum: { payAmount: true },
      }),
      this.prisma.order.aggregate({
        where: { brandId, createdAt: { gte: yesterday, lt: today }, status: activeStatus },
        _sum: { payAmount: true },
      }),
      this.prisma.order.aggregate({
        where: { brandId, createdAt: { gte: thisMonth }, status: activeStatus },
        _sum: { payAmount: true },
      }),
      this.prisma.product.count({ where: { brandId, status: 1 } }),
      this.prisma.user.count({ where: { brandId } }),
      this.prisma.order.count({
        where: { brandId, status: { in: [1, 2, 3] } },
      }),
    ]);

    const todayRevenueAmount = Number(todayRevenue._sum.payAmount ?? 0);
    const yesterdayRevenueAmount = Number(yesterdayRevenue._sum.payAmount ?? 0);
    const revenueGrowth = yesterdayRevenueAmount > 0
      ? (((todayRevenueAmount - yesterdayRevenueAmount) / yesterdayRevenueAmount) * 100).toFixed(1)
      : '100';

    return {
      todayOrders,
      todayRevenue: todayRevenueAmount,
      yesterdayRevenue: yesterdayRevenueAmount,
      revenueGrowth: `${revenueGrowth}%`,
      monthRevenue: Number(monthRevenue._sum.payAmount ?? 0),
      totalProducts,
      totalUsers,
      pendingOrders,
    };
  }

  /** 获取最近N天订单趋势 */
  async getOrderTrend(brandId: number, days = 7) {
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const [orderCount, revenue] = await Promise.all([
        this.prisma.order.count({
          where: { brandId, createdAt: { gte: date, lt: nextDate }, status: { in: [2, 3, 4] } },
        }),
        this.prisma.order.aggregate({
          where: { brandId, createdAt: { gte: date, lt: nextDate }, status: { in: [2, 3, 4] } },
          _sum: { payAmount: true },
        }),
      ]);

      result.push({
        date: date.toISOString().slice(0, 10),
        orderCount,
        revenue: Number(revenue._sum.payAmount ?? 0),
      });
    }
    return result;
  }

  /** 获取商品销量排行 */
  async getProductRanking(brandId: number, limit = 10) {
    const result = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      _count: { id: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });

    const products = await this.prisma.product.findMany({
      where: { id: { in: result.map((r) => r.productId) } },
      select: { id: true, name: true, imageUrl: true },
    });

    return result.map((item) => ({
      productId: item.productId,
      productName: products.find((p) => p.id === item.productId)?.name ?? '',
      totalQuantity: item._sum.quantity ?? 0,
      orderCount: item._count.id,
    }));
  }
}
