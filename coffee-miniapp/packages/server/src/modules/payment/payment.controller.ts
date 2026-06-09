import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BrandContextGuard } from '../../common/guards/brand-context.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BrandContext } from '../../common/decorators/brand-context.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('支付')
@Controller()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Get('v1/payments/:orderId/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: '查询订单支付状态' })
  getPaymentStatus(@Param('orderId') orderId: string) {
    return this.paymentService.getPaymentStatus(orderId);
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Post('v1/payments/create')
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建支付' })
  createPayment(
    @CurrentUser('sub') userId: string,
    @BrandContext() brandId: string,
    @Body() body: { orderId: string; paymentMethod: string },
  ) {
    return this.paymentService.createPayment(userId, brandId, body);
  }

  /**
   * 微信支付回调
   * ⚠️ 模拟模式：直接标记支付成功
   * 真实接入：微信服务器会调用此接口推送支付结果
   */
  @Public()
  @Post('v1/payments/wechat-callback')
  @ApiOperation({ summary: '微信支付回调' })
  wechatCallback(@Body() body: any) {
    console.log('[微信支付回调] 模拟接收:', JSON.stringify(body));
    return { code: 'SUCCESS', message: 'OK' };
  }

  /**
   * 支付宝回调
   * ⚠️ 模拟模式：直接标记支付成功
   * 真实接入：支付宝服务器会调用此接口推送支付结果
   */
  @Public()
  @Post('v1/payments/alipay-callback')
  @ApiOperation({ summary: '支付宝回调' })
  alipayCallback(@Body() body: any) {
    console.log('[支付宝回调] 模拟接收:', JSON.stringify(body));
    return 'success';
  }

  @UseGuards(JwtAuthGuard, BrandContextGuard)
  @Post('v1/payments/balance-pay')
  @ApiBearerAuth()
  @ApiOperation({ summary: '余额支付' })
  balancePay(
    @CurrentUser('sub') userId: string,
    @BrandContext() brandId: string,
    @Body() body: { orderId: string },
  ) {
    return this.paymentService.createPayment(userId, brandId, {
      orderId: body.orderId,
      paymentMethod: 'balance',
    });
  }
}
