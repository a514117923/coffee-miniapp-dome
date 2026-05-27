import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { MeituanDeliveryAdapter } from './adapters/meituan-delivery.adapter';
import { SelfDeliveryAdapter } from './adapters/self-delivery.adapter';
import { IDeliveryAdapter } from './adapters/delivery-adapter.interface';
import { CalculateDeliveryFeeDto, CreateDeliveryDto } from './dto/delivery.dto';

@Injectable()
export class DeliveryService {
  private readonly adapterMap: Record<string, IDeliveryAdapter>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly meituanAdapter: MeituanDeliveryAdapter,
    private readonly selfAdapter: SelfDeliveryAdapter,
  ) {
    this.adapterMap = {
      MEITUAN: this.meituanAdapter,
      SELF: this.selfAdapter,
    };
  }

  getAdapter(type: string): IDeliveryAdapter {
    const adapter = this.adapterMap[type];
    if (!adapter) throw new NotFoundException(`不支持的配送方式: ${type}`);
    return adapter;
  }

  /** 计算配送费 */
  async calculateFee(userId: number, dto: CalculateDeliveryFeeDto) {
    const store = await this.prisma.store.findUnique({ where: { id: dto.storeId } });
    if (!store) throw new NotFoundException('门店不存在');

    // 优先使用 addressId 查地址，否则使用 lat/lng 坐标
    let recipientLng: number;
    let recipientLat: number;

    if (dto.addressId) {
      const address = await this.prisma.address.findFirst({
        where: { id: dto.addressId, userId: BigInt(userId) },
      });
      if (!address) throw new NotFoundException('收货地址不存在');
      recipientLng = address.longitude ? Number(address.longitude) : 116.397428;
      recipientLat = address.latitude ? Number(address.latitude) : 39.90923;
    } else if (dto.lat && dto.lng) {
      recipientLat = dto.lat;
      recipientLng = dto.lng;
    } else {
      throw new NotFoundException('请提供收货地址或坐标信息');
    }

    const adapter = this.getAdapter('MEITUAN');
    return adapter.calculateFee({
      shopLongitude: Number(store.longitude),
      shopLatitude: Number(store.latitude),
      recipientLongitude: recipientLng,
      recipientLatitude: recipientLat,
      weight: 1,
    });
  }

  /** 创建配送订单 */
  async createDelivery(dto: CreateDeliveryDto) {
    const orderId = BigInt(dto.orderId);
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order) throw new NotFoundException('订单不存在');

    const adapter = this.getAdapter(dto.deliveryType);

    const store = await this.prisma.store.findUnique({ where: { id: order.storeId } });
    const addressSnapshot = order.addressSnapshot as any;

    const result = await adapter.createOrder({
      orderId: order.id.toString(),
      shopName: store?.name ?? '',
      shopPhone: store?.phone ?? '',
      shopAddress: store?.address ?? '',
      shopLongitude: store ? Number(store.longitude) : 116.397428,
      shopLatitude: store ? Number(store.latitude) : 39.90923,
      recipientName: addressSnapshot?.name ?? '',
      recipientPhone: addressSnapshot?.phone ?? '',
      recipientAddress: addressSnapshot?.detail ?? '',
      recipientLongitude: addressSnapshot?.longitude ?? 116.397428,
      recipientLatitude: addressSnapshot?.latitude ?? 39.90923,
      goodsDescription: `订单${order.orderNo}`,
      goodsWeight: 1,
    });

    if (result.success) {
      await this.prisma.delivery.create({
        data: {
          orderId: order.id,
          deliveryType: dto.deliveryType,
          status: 1,
          courierName: result.courierName,
          courierPhone: result.courierPhone,
          thirdPartyNo: result.deliveryOrderId,
          estimatedTime: result.estimatedDeliveryTime,
          deliveryFee: order.deliveryFee,
        },
      });
    }

    return result;
  }

  /** 查询配送状态 */
  async queryStatus(orderId: string) {
    const delivery = await this.prisma.delivery.findFirst({
      where: { orderId: BigInt(orderId) },
    });
    if (!delivery) throw new NotFoundException('配送订单不存在');

    const adapter = this.getAdapter(delivery.deliveryType);
    const status = await adapter.queryStatus(delivery.thirdPartyNo ?? '');

    const statusMap: Record<string, number> = {
      PENDING: 1,
      PICKED_UP: 2,
      DELIVERING: 3,
      DELIVERED: 4,
      CANCELLED: 5,
    };
    await this.prisma.delivery.update({
      where: { id: delivery.id },
      data: { status: statusMap[status.status] ?? 1 },
    });

    return status;
  }
}
