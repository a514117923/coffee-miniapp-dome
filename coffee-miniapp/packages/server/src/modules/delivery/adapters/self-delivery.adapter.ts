import { Injectable, Logger } from '@nestjs/common';
import {
  IDeliveryAdapter,
  CreateDeliveryParams,
  DeliveryOrderResult,
  CancelDeliveryParams,
  DeliveryCancelResult,
  DeliveryStatusResult,
  CalculateFeeParams,
  DeliveryFeeResult,
} from './delivery-adapter.interface';

/**
 * 门店自配送适配器
 * 门店自行安排人员配送，不依赖第三方配送平台
 */
@Injectable()
export class SelfDeliveryAdapter implements IDeliveryAdapter {
  private readonly logger = new Logger(SelfDeliveryAdapter.name);

  async createOrder(params: CreateDeliveryParams): Promise<DeliveryOrderResult> {
    this.logger.log(`[自配送] 创建配送订单: ${params.orderId}`);

    return {
      success: true,
      deliveryOrderId: `SELF${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      estimatedDeliveryTime: 45,
      message: '门店自配送单创建成功',
    };
  }

  async cancelOrder(params: CancelDeliveryParams): Promise<DeliveryCancelResult> {
    this.logger.log(`[自配送] 取消配送订单: ${params.deliveryOrderId}`);
    return { success: true, message: '自配送单已取消' };
  }

  async queryStatus(deliveryOrderId: string): Promise<DeliveryStatusResult> {
    return {
      status: 'PENDING',
      estimatedDeliveryTime: 30,
    };
  }

  async calculateFee(params: CalculateFeeParams): Promise<DeliveryFeeResult> {
    // 自配送可自定义计费规则
    return {
      fee: 0, // 门店自行承担配送费
      distance: 0,
      estimatedTime: 45,
      description: '门店自配送（免配送费）',
    };
  }
}
