import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { FeiePrinterAdapter } from './adapters/feie-printer.adapter';
import { PrintContent } from './adapters/printer-adapter.interface';

@Injectable()
export class PrinterService {
  private readonly logger = new Logger(PrinterService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly feieAdapter: FeiePrinterAdapter,
  ) {}

  /** 打印订单小票 */
  async printOrder(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: BigInt(orderId) },
      include: { items: true, store: true },
    });
    if (!order) throw new NotFoundException('订单不存在');

    const printerId = `PRINTER_${order.storeId}`;

    const content: PrintContent = {
      type: 'RECEIPT',
      orderId: order.id.toString(),
      orderNo: order.orderNo,
      storeName: order.store?.name ?? '',
      items: order.items.map((item: any) => ({
        name: item.productName,
        quantity: item.quantity,
        price: Number(item.unitPrice) * 100,
      })),
      totalAmount: Number(order.totalAmount) * 100,
      discountAmount: Number(order.discountAmount) * 100,
      payAmount: Number(order.payAmount) * 100,
      payType: '',
      orderType: order.orderType === 1 ? 'PICKUP' : 'DELIVERY',
      createTime: order.createdAt.toISOString(),
      remark: order.remark ?? undefined,
    };

    const result = await this.feieAdapter.print(printerId, content);

    await this.prisma.printRecord.create({
      data: {
        orderId: order.id,
        storeId: order.storeId,
        type: 'RECEIPT',
        status: result.success ? 2 : 3,
        content: JSON.stringify(content),
      },
    });

    return result;
  }

  /** 打印后厨单 */
  async printKitchenOrder(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: BigInt(orderId) },
      include: { items: true, store: true },
    });
    if (!order) throw new NotFoundException('订单不存在');

    const printerId = `KITCHEN_${order.storeId}`;

    const content: PrintContent = {
      type: 'KITCHEN',
      orderId: order.id.toString(),
      orderNo: order.orderNo,
      storeName: order.store?.name ?? '',
      items: order.items.map((item: any) => ({
        name: item.productName,
        quantity: item.quantity,
        price: Number(item.unitPrice) * 100,
      })),
      totalAmount: Number(order.totalAmount) * 100,
      discountAmount: 0,
      payAmount: 0,
      payType: '',
      orderType: order.orderType === 1 ? 'PICKUP' : 'DELIVERY',
      createTime: order.createdAt.toISOString(),
      remark: order.remark ?? undefined,
    };

    const result = await this.feieAdapter.print(printerId, content);

    await this.prisma.printRecord.create({
      data: {
        orderId: order.id,
        storeId: order.storeId,
        type: 'KITCHEN',
        status: result.success ? 2 : 3,
        content: JSON.stringify(content),
      },
    });

    return result;
  }

  /** 查询打印机状态 */
  async queryPrinterStatus(storeId: number) {
    const printerId = `PRINTER_${storeId}`;
    return this.feieAdapter.queryStatus(printerId);
  }
}
