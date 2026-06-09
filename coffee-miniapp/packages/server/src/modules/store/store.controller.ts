import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StoreService } from './store.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BrandContextGuard } from '../../common/guards/brand-context.guard';
import { BrandContext } from '../../common/decorators/brand-context.decorator';

@ApiTags('门店')
@Controller()
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('v1/stores/nearby')
  @ApiBearerAuth()
  @ApiOperation({ summary: '附近门店' })
  nearby(
    @BrandContext() brandId: string,
    @Query('longitude') lng?: string,
    @Query('latitude') lat?: string,
    @Query('lng') lng2?: string,
    @Query('lat') lat2?: string,
  ) {
    const longitude = parseFloat(lng || lng2 || '0');
    const latitude = parseFloat(lat || lat2 || '0');
    return this.storeService.getNearbyStores(BigInt(brandId), longitude, latitude);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('v1/stores/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '门店详情' })
  detail(@Param('id') id: string) {
    return this.storeService.getStoreDetail(BigInt(id));
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('admin/stores')
  @ApiBearerAuth()
  listAdmin(@BrandContext() brandId: string) {
    return this.storeService.listStores(BigInt(brandId));
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Post('admin/stores')
  @ApiBearerAuth()
  create(@BrandContext() brandId: string, @Body() body: any) {
    return this.storeService.createStore(BigInt(brandId), body);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Put('admin/stores/:id')
  @ApiBearerAuth()
  update(@Param('id') id: string, @Body() body: any) {
    return this.storeService.updateStore(BigInt(id), body);
  }
}
