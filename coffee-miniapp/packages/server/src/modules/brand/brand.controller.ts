import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BrandService } from './brand.service';

@ApiTags('后台 - 品牌管理')
@ApiBearerAuth()
@Controller('admin/brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Get()
  @ApiOperation({ summary: '获取品牌列表' })
  getBrands(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.brandService.getBrands(
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '获取品牌详情' })
  getBrand(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.getBrand(id);
  }

  @Post()
  @ApiOperation({ summary: '创建品牌' })
  createBrand(@Body() body: { name: string; logo?: string; description?: string; primaryColor?: string }) {
    return this.brandService.createBrand(body);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新品牌信息' })
  updateBrand(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { name?: string; logo?: string; description?: string; primaryColor?: string },
  ) {
    return this.brandService.updateBrand(id, body);
  }

  @Put(':id/config')
  @ApiOperation({ summary: '更新品牌第三方配置' })
  updateBrandConfig(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      wechatAppId?: string;
      wechatAppSecret?: string;
      alipayAppId?: string;
      alipayPrivateKey?: string;
      meituanAppKey?: string;
      meituanAppSecret?: string;
      printerSn?: string;
    },
  ) {
    return this.brandService.updateBrandConfig(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除品牌' })
  deleteBrand(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.deleteBrand(id);
  }
}
