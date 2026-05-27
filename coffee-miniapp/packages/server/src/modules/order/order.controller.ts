import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BrandContextGuard } from '../../common/guards/brand-context.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BrandContext } from '../../common/decorators/brand-context.decorator';

@ApiTags('订单')
@Controller('v1/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建订单' })
  createOrder(
    @CurrentUser('sub') userId: string,
    @BrandContext() brandId: string,
    @Body() body: any,
  ) {
    return this.orderService.createOrder(BigInt(userId), BigInt(brandId), body);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: '我的订单列表' })
  getOrders(
    @CurrentUser('sub') userId: string,
    @BrandContext() brandId: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '10',
  ) {
    return this.orderService.getUserOrders(
      BigInt(userId),
      BigInt(brandId),
      status ? parseInt(status) : undefined,
      parseInt(page),
      parseInt(pageSize),
    );
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '订单详情' })
  getOrderDetail(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.orderService.getOrderDetail(BigInt(id), BigInt(userId));
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Put(':id/cancel')
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消订单' })
  cancelOrder(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.orderService.cancelOrder(BigInt(id), BigInt(userId));
  }
}

@ApiTags('订单管理')
@Controller('admin/orders')
export class OrderAdminController {
  constructor(private readonly orderService: OrderService) {}

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: '后台订单列表' })
  listOrders(
    @BrandContext() brandId: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
  ) {
    return this.orderService.listOrders(
      BigInt(brandId),
      status ? parseInt(status) : undefined,
      parseInt(page),
      parseInt(pageSize),
    );
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Put(':id/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新订单状态' })
  updateStatus(@Param('id') id: string, @Body() body: { status: number }) {
    return this.orderService.updateOrderStatus(BigInt(id), body.status);
  }
}
