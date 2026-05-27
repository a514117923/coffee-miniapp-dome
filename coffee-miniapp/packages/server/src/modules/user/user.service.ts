import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto, UpdateAddressDto } from './dto/address.dto';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  /** 获取用户资料 */
  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        member: { include: { level: true } },
      },
    });
    if (!user) throw new NotFoundException('用户不存在');
    const { openid, ...result } = user;
    return result;
  }

  /** 更新用户资料 */
  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const data: any = {};
    if (dto.nickname) data.nickname = dto.nickname;
    if (dto.avatar) data.avatarUrl = dto.avatar;
    if (dto.phone) data.phone = dto.phone;

    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  /** 获取收货地址列表 */
  async getAddresses(userId: number) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  /** 获取地址详情 */
  async getAddress(userId: number, addressId: number) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) throw new NotFoundException('地址不存在');
    return address;
  }

  /** 创建收货地址 */
  async createAddress(userId: number, dto: CreateAddressDto) {
    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.create({
      data: {
        userId,
        name: dto.contactName,
        phone: dto.contactPhone,
        province: dto.provinceName ?? '',
        city: dto.cityName ?? '',
        district: dto.districtName ?? '',
        detail: dto.detailAddress,
        isDefault: dto.isDefault ?? false,
        longitude: dto.longitude,
        latitude: dto.latitude,
      },
    });
  }

  /** 更新收货地址 */
  async updateAddress(userId: number, addressId: number, dto: UpdateAddressDto) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) throw new NotFoundException('地址不存在');

    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const data: any = {};
    if (dto.contactName) data.name = dto.contactName;
    if (dto.contactPhone) data.phone = dto.contactPhone;
    if (dto.provinceName !== undefined) data.province = dto.provinceName;
    if (dto.cityName !== undefined) data.city = dto.cityName;
    if (dto.districtName !== undefined) data.district = dto.districtName;
    if (dto.detailAddress) data.detail = dto.detailAddress;
    if (dto.isDefault !== undefined) data.isDefault = dto.isDefault;
    if (dto.latitude !== undefined) data.latitude = dto.latitude;
    if (dto.longitude !== undefined) data.longitude = dto.longitude;

    return this.prisma.address.update({
      where: { id: addressId },
      data,
    });
  }

  /** 删除收货地址 */
  async deleteAddress(userId: number, addressId: number) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) throw new NotFoundException('地址不存在');
    await this.prisma.address.delete({ where: { id: addressId } });
    return { success: true };
  }

  /** 获取用户钱包（余额/积分） */
  async getWallet(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { balance: true, points: true },
    });
    if (!user) throw new NotFoundException('用户不存在');
    return { balance: user.balance, points: user.points };
  }

  /** 收藏商品 */
  async addFavorite(userId: number, productId: number) {
    return this.prisma.favorite.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    });
  }

  /** 取消收藏 */
  async removeFavorite(userId: number, productId: number) {
    await this.prisma.favorite.deleteMany({
      where: { userId, productId },
    });
    return { success: true };
  }

  /** 获取收藏列表 */
  async getFavorites(userId: number, page = 1, pageSize = 20) {
    const [list, total] = await Promise.all([
      this.prisma.favorite.findMany({
        where: { userId },
        include: { product: true },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.favorite.count({ where: { userId } }),
    ]);
    return { list, total, page, pageSize };
  }
}
