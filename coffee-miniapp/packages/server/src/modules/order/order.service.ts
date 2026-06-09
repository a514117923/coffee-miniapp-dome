import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ConfigService } from '@nestjs/config';
import * as nanoid from 'nanoid';

@Injectable()
export class OrderService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  /** 创建订单 */
  async createOrder(userId: bigint, brandId: bigint, data: any) {
    const { storeId, orderType, items, couponId, addressId, remark } = data;

    // 参数校验
    if (!storeId) throw new BadRequestException('缺少门店ID (storeId)');
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new BadRequestException('缺少商品列表 (items)');
    }
    for (const item of items) {
      if (!item.productId) throw new BadRequestException('商品缺少 productId');
      if (!item.quantity || item.quantity < 1) throw new BadRequestException('商品数量必须大于 0');
    }

    // 1. 验证门店
    const store = await this.prisma.store.findFirst({
      where: { id: BigInt(storeId), brandId, status: 1 },
    });
    if (!store) throw new NotFoundException('门店不存在或未营业');

    // 2. 查询商品信息并计算价格
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await this.prisma.product.findFirst({
        where: { id: BigInt(item.productId), brandId, status: 1 },
        include: { specs: { include: { options: true } } },
      });
      if (!product) throw new NotFoundException(`商品不存在: ${item.productId}`);

      let unitPrice = Number(product.basePrice);
      const specsSnapshot: any[] = [];

      // 计算规格加价
      if (item.specs && item.specs.length > 0) {
        for (const spec of item.specs) {
          const specRecord = product.specs.find((s) => s.id === BigInt(spec.specId));
          if (specRecord) {
            const option = specRecord.options.find((o) => o.id === BigInt(spec.optionId));
            if (option) {
              unitPrice += Number(option.extraPrice);
              specsSnapshot.push({
                specId: specRecord.id.toString(),
                specName: specRecord.name,
                optionId: option.id.toString(),
                optionName: option.name,
                extraPrice: Number(option.extraPrice),
              });
            }
          }
        }
      }

      const subtotal = unitPrice * item.quantity;
      totalAmount += subtotal;

      orderItems.push({
        productId: product.id,
        productName: product.name,
        productImage: product.imageUrl,
        quantity: item.quantity,
        unitPrice,
        specsJson: specsSnapshot,
        subtotal,
      });
    }

    // 3. 优惠券计算
    let discountAmount = 0;
    if (couponId) {
      const userCoupon = await this.prisma.userCoupon.findFirst({
        where: {
          id: BigInt(couponId),
          userId,
          status: 1, // 未使用
        },
        include: { coupon: true },
      });
      if (!userCoupon) throw new BadRequestException('优惠券不可用');

      const coupon = userCoupon.coupon;
      if (totalAmount >= Number(coupon.threshold)) {
        if (coupon.type === 1 || coupon.type === 3) {
          // 满减/新人券
          discountAmount = Number(coupon.discountValue);
        } else if (coupon.type === 2) {
          // 折扣券
          discountAmount = totalAmount * (1 - Number(coupon.discountValue));
        }
      }
    }

    // 4. 配送费
    let deliveryFee = 0;
    if (orderType === 2) {
      deliveryFee = 5; // 简化：默认5元配送费
    }

    // 5. 生成取餐码
    const pickupCode = orderType === 1 ? nanoid.customAlphabet('0123456789', 6)() : null;

    // 6. 创建订单
    const payAmount = totalAmount - discountAmount + deliveryFee;
    const orderNo = `CN${Date.now()}${nanoid.nanoid(4).toUpperCase()}`;

    const order = await this.prisma.order.create({
      data: {
        orderNo,
        brandId,
        userId,
        storeId: BigInt(storeId),
        orderType,
        status: 1, // 待支付
        totalAmount,
        discountAmount,
        packAmount: 0,
        deliveryFee,
        payAmount: Math.max(payAmount, 0),
        couponId: couponId ? BigInt(couponId) : null,
        pickupCode,
        remark: remark || null,
      },
    });

    // 7. 创建订单项
    await this.prisma.orderItem.createMany({
      data: orderItems.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        specsJson: item.specsJson,
        subtotal: item.subtotal,
      })),
    });

    return { id: order.id.toString(), orderNo, pickupCode, totalAmount, discountAmount, deliveryFee, payAmount: Math.max(payAmount, 0) };
  }

  /** 获取用户订单列表 */
  async getUserOrders(userId: bigint, brandId: bigint, status?: number, page = 1, pageSize = 10) {
    const where: any = { userId, brandId };
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: true,
          store: { select: { name: true, address: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      items: items.map((o) => this.formatOrder(o)),
      total,
      page,
      pageSize,
    };
  }

  /** 获取订单详情 */
  async getOrderDetail(orderId: bigint, userId: bigint) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: true,
        store: true,
        payment: true,
        delivery: true,
      },
    });
    if (!order) throw new NotFoundException('订单不存在');
    return this.formatOrder(order);
  }

  /** 更新订单状态（后台） */
  async updateOrderStatus(orderId: bigint, status: number) {
    const updateData: any = { status };
    if (status === 5) updateData.completedAt = new Date(); // 已完成
    if (status === 6) updateData.cancelledAt = new Date(); // 已取消

    return this.prisma.order.update({
      where: { id: orderId },
      data: updateData,
    });
  }

  /** 取消订单 */
  async cancelOrder(orderId: bigint, userId: bigint) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId, status: 1 }, // 仅待支付可取消
    });
    if (!order) throw new BadRequestException('订单无法取消');

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 6, cancelledAt: new Date() },
    });
  }

  /** 后台 - 订单列表 */
  async listOrders(brandId: bigint, status?: number, page = 1, pageSize = 20) {
    const where: any = { brandId };
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: true,
          user: { select: { nickname: true, phone: true } },
          store: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      items: items.map((o) => this.formatOrder(o)),
      total,
      page,
      pageSize,
    };
  }

  private formatOrder(o: any) {
    return {
      id: o.id.toString(),
      orderNo: o.orderNo,
      orderType: o.orderType,
      status: o.status,
      totalAmount: Number(o.totalAmount),
      discountAmount: Number(o.discountAmount),
      deliveryFee: Number(o.deliveryFee),
      payAmount: Number(o.payAmount),
      pickupCode: o.pickupCode,
      remark: o.remark,
      paidAt: o.paidAt,
      completedAt: o.completedAt,
      createdAt: o.createdAt,
      items: (o.items || []).map((i: any) => ({
        ...i,
        id: i.id.toString(),
        productId: i.productId.toString(),
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
      })),
      store: o.store ? { name: o.store.name, address: o.store.address } : null,
      user: o.user || null,
      payment: o.payment || null,
      delivery: o.delivery || null,
    };
  }
}
