import { Controller, Post, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrinterService } from './printer.service';

@ApiTags('打印')
@ApiBearerAuth()
@Controller('v1/printer')
export class PrinterController {
  constructor(private readonly printerService: PrinterService) {}

  @Post('order/:orderId')
  @ApiOperation({ summary: '打印订单小票' })
  printOrder(@Param('orderId') orderId: string) {
    return this.printerService.printOrder(orderId);
  }

  @Post('kitchen/:orderId')
  @ApiOperation({ summary: '打印后厨单' })
  printKitchenOrder(@Param('orderId') orderId: string) {
    return this.printerService.printKitchenOrder(orderId);
  }

  @Get('status/:storeId')
  @ApiOperation({ summary: '查询打印机状态' })
  queryStatus(@Param('storeId', ParseIntPipe) storeId: number) {
    return this.printerService.queryPrinterStatus(storeId);
  }
}
