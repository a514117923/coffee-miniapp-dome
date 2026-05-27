import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('后台 - 数据看板')
@ApiBearerAuth()
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: '获取数据概览' })
  getOverview(@CurrentUser() user: any) {
    return this.dashboardService.getOverview(user.brandId);
  }

  @Get('order-trend')
  @ApiOperation({ summary: '获取订单趋势' })
  getOrderTrend(@CurrentUser() user: any, @Query('days') days?: string) {
    return this.dashboardService.getOrderTrend(user.brandId, days ? parseInt(days) : 7);
  }

  @Get('product-ranking')
  @ApiOperation({ summary: '获取商品销量排行' })
  getProductRanking(@CurrentUser() user: any, @Query('limit') limit?: string) {
    return this.dashboardService.getProductRanking(user.brandId, limit ? parseInt(limit) : 10);
  }
}
