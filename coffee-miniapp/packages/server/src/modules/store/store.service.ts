import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class StoreService {
  constructor(private prisma: PrismaService) {}

  async getNearbyStores(brandId: bigint, longitude: number, latitude: number, radius = 5) {
    // 简化：返回该品牌所有营业门店
    // 生产环境应使用 MySQL 空间函数 ST_Distance_Sphere 计算距离
    const stores = await this.prisma.store.findMany({
      where: { brandId, status: 1 },
    });
    return stores.map((s) => ({
      id: s.id.toString(),
      name: s.name,
      address: s.address,
      longitude: Number(s.longitude),
      latitude: Number(s.latitude),
      phone: s.phone,
      businessHours: s.businessHours,
      status: s.status,
      distance: this.calcDistance(latitude, longitude, Number(s.latitude), Number(s.longitude)),
    }));
  }

  async getStoreDetail(storeId: bigint) {
    const store = await this.prisma.store.findUnique({ where: { id: storeId } });
    if (!store) throw new NotFoundException('门店不存在');
    return { ...store, id: store.id.toString(), longitude: Number(store.longitude), latitude: Number(store.latitude) };
  }

  async listStores(brandId: bigint) {
    return this.prisma.store.findMany({ where: { brandId }, orderBy: { id: 'asc' } });
  }

  async createStore(brandId: bigint, data: any) {
    return this.prisma.store.create({
      data: {
        brandId,
        name: data.name,
        address: data.address,
        longitude: data.longitude,
        latitude: data.latitude,
        phone: data.phone,
        businessHours: data.businessHours,
        status: data.status ?? 1,
      },
    });
  }

  async updateStore(storeId: bigint, data: any) {
    return this.prisma.store.update({
      where: { id: storeId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.address && { address: data.address }),
        ...(data.longitude !== undefined && { longitude: data.longitude }),
        ...(data.latitude !== undefined && { latitude: data.latitude }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.businessHours !== undefined && { businessHours: data.businessHours }),
        ...(data.status !== undefined && { status: data.status }),
      },
    });
  }

  private calcDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      (Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2));
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
  }
}
