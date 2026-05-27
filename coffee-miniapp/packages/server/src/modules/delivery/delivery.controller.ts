import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DeliveryService } from './delivery.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CalculateDeliveryFeeDto, CreateDeliveryDto } from './dto/delivery.dto';

@ApiTags('用户端 - 配送')
@ApiBearerAuth()
@Controller('v1/delivery')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Post('calculate-fee')
  @ApiOperation({ summary: '计算配送费' })
  calculateFee(@CurrentUser() user: any, @Body() dto: CalculateDeliveryFeeDto) {
    return this.deliveryService.calculateFee(user.sub, dto);
  }

  @Post('create')
  @ApiOperation({ summary: '创建配送订单' })
  createDelivery(@Body() dto: CreateDeliveryDto) {
    return this.deliveryService.createDelivery(dto);
  }

  @Get('status')
  @ApiOperation({ summary: '查询配送状态' })
  queryStatus(@Query('orderId') orderId: string) {
    return this.deliveryService.queryStatus(orderId);
  }
}
