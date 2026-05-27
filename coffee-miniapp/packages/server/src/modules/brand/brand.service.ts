import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class BrandService {
  constructor(private readonly prisma: PrismaService) {}

  /** 获取品牌列表 */
  async getBrands(page = 1, pageSize = 20) {
    const [list, total] = await Promise.all([
      this.prisma.brand.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          brandConfig: true,
          _count: { select: { stores: true, products: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.brand.count(),
    ]);
    return { list, total, page, pageSize };
  }

  /** 获取品牌详情 */
  async getBrand(brandId: number) {
    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId },
      include: {
        brandConfig: true,
        memberLevels: { orderBy: { minSpent: 'asc' } },
      },
    });
    if (!brand) throw new NotFoundException('品牌不存在');
    return brand;
  }

  /** 创建品牌 */
  async createBrand(data: { name: string; logo?: string; description?: string; primaryColor?: string }) {
    return this.prisma.brand.create({
      data: {
        name: data.name,
        logo: data.logo,
        description: data.description,
        primaryColor: data.primaryColor ?? '#0D47A1',
        brandConfig: {
          create: {},
        },
      },
      include: { brandConfig: true },
    });
  }

  /** 更新品牌信息 */
  async updateBrand(brandId: number, data: { name?: string; logo?: string; description?: string; primaryColor?: string }) {
    return this.prisma.brand.update({
      where: { id: brandId },
      data,
    });
  }

  /** 更新品牌配置 */
  async updateBrandConfig(
    brandId: number,
    data: {
      wechatAppId?: string;
      wechatAppSecret?: string;
      alipayAppId?: string;
      alipayPrivateKey?: string;
      meituanAppKey?: string;
      meituanAppSecret?: string;
      printerSn?: string;
    },
  ) {
    return this.prisma.brandConfig.upsert({
      where: { brandId },
      create: { brandId, ...data },
      update: data,
    });
  }

  /** 删除品牌 */
  async deleteBrand(brandId: number) {
    await this.prisma.brand.delete({ where: { id: brandId } });
    return { success: true };
  }
}
