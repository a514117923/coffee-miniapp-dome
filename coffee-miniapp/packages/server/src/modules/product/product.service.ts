import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  /** 获取分类列表（含商品） */
  async getCategoriesWithProducts(brandId: bigint) {
    const categories = await this.prisma.category.findMany({
      where: { brandId, status: 1 },
      orderBy: { sortOrder: 'asc' },
      include: {
        products: {
          where: { status: 1 },
          orderBy: { sortOrder: 'asc' },
          include: {
            specs: {
              orderBy: { sortOrder: 'asc' },
              include: {
                options: { orderBy: { id: 'asc' } },
              },
            },
          },
        },
      },
    });
    return categories.map((c) => this.formatCategory(c));
  }

  /** 获取商品详情 */
  async getProductDetail(productId: bigint, brandId: bigint) {
    const product = await this.prisma.product.findFirst({
      where: { id: productId, brandId, status: 1 },
      include: {
        category: true,
        specs: {
          orderBy: { sortOrder: 'asc' },
          include: {
            options: { orderBy: { id: 'asc' } },
          },
        },
      },
    });
    if (!product) throw new NotFoundException('商品不存在');
    return this.formatProduct(product);
  }

  /** 搜索商品 */
  async searchProducts(keyword: string, brandId: bigint) {
    const products = await this.prisma.product.findMany({
      where: {
        brandId,
        status: 1,
        name: { contains: keyword },
      },
      include: {
        specs: { include: { options: true } },
      },
    });
    return products.map((p) => this.formatProduct(p));
  }

  // ========== 后台管理 ==========

  /** 后台 - 商品列表 */
  async listProducts(brandId: bigint, page: number, pageSize: number, categoryId?: number, status?: number) {
    const where: any = { brandId };
    if (categoryId) where.categoryId = BigInt(categoryId);
    if (status !== undefined) where.status = status;

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: { sortOrder: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: items.map((p) => ({
        ...this.formatProduct(p),
        status: p.status,
        sortOrder: p.sortOrder,
        category: p.category ? { id: p.category.id.toString(), name: p.category.name } : null,
      })),
      total,
      page,
      pageSize,
    };
  }

  /** 后台 - 创建商品（含规格） */
  async createProduct(brandId: bigint, data: any) {
    const product = await this.prisma.product.create({
      data: {
        brandId,
        categoryId: BigInt(data.categoryId),
        name: data.name,
        description: data.description,
        imageUrl: data.imageUrl,
        basePrice: data.basePrice,
        status: data.status ?? 1,
        sortOrder: data.sortOrder ?? 0,
      },
    });

    if (data.specs && data.specs.length > 0) {
      for (const specData of data.specs) {
        const spec = await this.prisma.productSpec.create({
          data: {
            productId: product.id,
            name: specData.name,
            isRequired: specData.isRequired ?? true,
            sortOrder: specData.sortOrder ?? 0,
          },
        });

        if (specData.options && specData.options.length > 0) {
          await this.prisma.specOption.createMany({
            data: specData.options.map((opt: any, idx: number) => ({
              specId: spec.id,
              name: opt.name,
              extraPrice: opt.extraPrice ?? 0,
              isDefault: opt.isDefault ?? (idx === 0),
            })),
          });
        }
      }
    }

    return this.getProductDetail(product.id, brandId);
  }

  /** 后台 - 更新商品 */
  async updateProduct(productId: bigint, brandId: bigint, data: any) {
    await this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(data.categoryId && { categoryId: BigInt(data.categoryId) }),
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.imageUrl && { imageUrl: data.imageUrl }),
        ...(data.basePrice !== undefined && { basePrice: data.basePrice }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
    });
    return this.getProductDetail(productId, brandId);
  }

  /** 后台 - 删除/下架商品 */
  async deleteProduct(productId: bigint) {
    return this.prisma.product.update({
      where: { id: productId },
      data: { status: 0 },
    });
  }

  /** 后台 - 分类管理 */
  async listCategories(brandId: bigint) {
    return this.prisma.category.findMany({
      where: { brandId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createCategory(brandId: bigint, data: any) {
    return this.prisma.category.create({
      data: {
        brandId,
        name: data.name,
        icon: data.icon,
        sortOrder: data.sortOrder ?? 0,
        status: data.status ?? 1,
      },
    });
  }

  async updateCategory(categoryId: bigint, data: any) {
    return this.prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.icon !== undefined && { icon: data.icon }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        ...(data.status !== undefined && { status: data.status }),
      },
    });
  }

  async deleteCategory(categoryId: bigint) {
    return this.prisma.category.update({
      where: { id: categoryId },
      data: { status: 0 },
    });
  }

  // ========== 格式化 ==========

  private formatCategory(c: any) {
    return {
      id: c.id.toString(),
      name: c.name,
      icon: c.icon,
      sortOrder: c.sortOrder,
      products: (c.products || []).map((p: any) => this.formatProduct(p)),
    };
  }

  private formatProduct(p: any) {
    return {
      id: p.id.toString(),
      name: p.name,
      description: p.description,
      imageUrl: p.imageUrl,
      basePrice: Number(p.basePrice),
      specs: (p.specs || []).map((s: any) => ({
        id: s.id.toString(),
        name: s.name,
        isRequired: s.isRequired,
        sortOrder: s.sortOrder,
        options: (s.options || []).map((o: any) => ({
          id: o.id.toString(),
          name: o.name,
          extraPrice: Number(o.extraPrice),
          isDefault: o.isDefault,
        })),
      })),
    };
  }
}
