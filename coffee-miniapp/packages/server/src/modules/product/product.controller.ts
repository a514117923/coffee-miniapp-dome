import { Controller, Get, Post, Put, Delete, Query, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BrandContextGuard } from '../../common/guards/brand-context.guard';
import { BrandContext } from '../../common/decorators/brand-context.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('商品')
@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  // ========== 用户端 ==========

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('v1/categories')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取分类列表' })
  getCategories(@BrandContext() brandId: string) {
    return this.productService.listCategories(BigInt(brandId));
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('v1/products')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取菜单（分类+商品）' })
  getMenu(@BrandContext() brandId: string) {
    return this.productService.getCategoriesWithProducts(BigInt(brandId));
  }

  // ⚠️ search 必须在 :id 之前声明，否则 "search" 会被当作 :id 参数
  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('v1/products/search')
  @ApiBearerAuth()
  @ApiOperation({ summary: '搜索商品' })
  async search(@Query('keyword') keyword: string, @BrandContext() brandId: string) {
    return this.productService.searchProducts(keyword, BigInt(brandId));
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('v1/products/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '商品详情' })
  getDetail(@Param('id') id: string, @BrandContext() brandId: string) {
    return this.productService.getProductDetail(BigInt(id), BigInt(brandId));
  }
}

@ApiTags('商品管理')
@Controller('admin')
export class CategoryController {
  constructor(private readonly productService: ProductService) {}

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('categories')
  @ApiBearerAuth()
  @ApiOperation({ summary: '分类列表' })
  listCategories(@BrandContext() brandId: string) {
    return this.productService.listCategories(BigInt(brandId));
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Post('categories')
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建分类' })
  createCategory(@BrandContext() brandId: string, @Body() body: any) {
    return this.productService.createCategory(BigInt(brandId), body);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Put('categories/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新分类' })
  updateCategory(@Param('id') id: string, @Body() body: any) {
    return this.productService.updateCategory(BigInt(id), body);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Delete('categories/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除分类' })
  deleteCategory(@Param('id') id: string) {
    return this.productService.deleteCategory(BigInt(id));
  }
}

@ApiTags('商品管理')
@Controller('admin')
export class ProductAdminController {
  constructor(private readonly productService: ProductService) {}

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('products')
  @ApiBearerAuth()
  @ApiOperation({ summary: '商品列表' })
  listProducts(
    @BrandContext() brandId: string,
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('categoryId') categoryId?: string,
    @Query('status') status?: string,
  ) {
    return this.productService.listProducts(
      BigInt(brandId),
      parseInt(page),
      parseInt(pageSize),
      categoryId ? parseInt(categoryId) : undefined,
      status ? parseInt(status) : undefined,
    );
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Post('products')
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建商品' })
  createProduct(@BrandContext() brandId: string, @Body() body: any) {
    return this.productService.createProduct(BigInt(brandId), body);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Put('products/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新商品' })
  updateProduct(@Param('id') id: string, @BrandContext() brandId: string, @Body() body: any) {
    return this.productService.updateProduct(BigInt(id), BigInt(brandId), body);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Delete('products/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '下架商品' })
  deleteProduct(@Param('id') id: string) {
    return this.productService.deleteProduct(BigInt(id));
  }
}
