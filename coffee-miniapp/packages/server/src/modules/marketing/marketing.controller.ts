import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MarketingService } from './marketing.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateCouponTemplateDto, ClaimCouponDto } from './dto/coupon.dto';
import { RechargeDto } from './dto/recharge.dto';

@ApiTags('用户端 - 营销')
@ApiBearerAuth()
@Controller('v1/marketing')
export class MarketingController {
  constructor(private readonly marketingService: MarketingService) {}

  @Get('coupons')
  @ApiOperation({ summary: '获取可领取的优惠券列表' })
  getAvailableCoupons(@CurrentUser() user: any) {
    return this.marketingService.getAvailableCoupons(user.brandId);
  }

  @Get('coupons/mine')
  @ApiOperation({ summary: '获取我的优惠券' })
  getMyCoupons(
    @CurrentUser() user: any,
    @Query('status') status?: 'AVAILABLE' | 'USED' | 'EXPIRED',
  ) {
    return this.marketingService.getMyCoupons(user.sub, status);
  }

  @Post('coupons/claim')
  @ApiOperation({ summary: '领取优惠券' })
  claimCoupon(@CurrentUser() user: any, @Body() dto: ClaimCouponDto) {
    return this.marketingService.claimCoupon(user.sub, user.brandId, dto);
  }

  @Post('recharge')
  @ApiOperation({ summary: '创建充值订单' })
  createRechargeOrder(@CurrentUser() user: any, @Body() dto: RechargeDto) {
    return this.marketingService.createRechargeOrder(user.sub, user.brandId, dto);
  }

  @Get('recharge/records')
  @ApiOperation({ summary: '获取充值记录' })
  getRechargeRecords(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.marketingService.getRechargeRecords(
      user.sub,
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }
}

@ApiTags('后台 - 营销管理')
@ApiBearerAuth()
@Controller('admin/marketing')
export class AdminMarketingController {
  constructor(private readonly marketingService: MarketingService) {}

  @Get('coupons')
  @ApiOperation({ summary: '获取优惠券列表' })
  getCouponList(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.marketingService.getCouponList(
      user.brandId,
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }

  @Post('coupons')
  @ApiOperation({ summary: '创建优惠券' })
  createCoupon(@CurrentUser() user: any, @Body() dto: CreateCouponTemplateDto) {
    return this.marketingService.createCoupon(user.brandId, dto);
  }

  @Delete('coupons/:id')
  @ApiOperation({ summary: '删除优惠券' })
  deleteCoupon(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
    return this.marketingService.deleteCoupon(user.brandId, id);
  }

  @Get('recharge/stats')
  @ApiOperation({ summary: '获取充值统计' })
  getRechargeStats(@CurrentUser() user: any) {
    return this.marketingService.getRechargeStats(user.brandId);
  }
}
