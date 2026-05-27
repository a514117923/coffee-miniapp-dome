/**
 * 配送适配器接口
 * 统一的配送服务抽象，支持不同配送方式的切换
 */
export interface IDeliveryAdapter {
  /** 创建配送订单 */
  createOrder(params: CreateDeliveryParams): Promise<DeliveryOrderResult>;

  /** 取消配送订单 */
  cancelOrder(params: CancelDeliveryParams): Promise<DeliveryCancelResult>;

  /** 查询配送状态 */
  queryStatus(deliveryOrderId: string): Promise<DeliveryStatusResult>;

  /** 计算配送费 */
  calculateFee(params: CalculateFeeParams): Promise<DeliveryFeeResult>;
}

export interface CreateDeliveryParams {
  orderId: string;
  shopName: string;
  shopPhone: string;
  shopAddress: string;
  shopLongitude: number;
  shopLatitude: number;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientLongitude: number;
  recipientLatitude: number;
  goodsDescription: string;
  goodsWeight: number; // kg
}

export interface DeliveryOrderResult {
  success: boolean;
  deliveryOrderId: string;
  courierName?: string;
  courierPhone?: string;
  estimatedDeliveryTime?: number; // 分钟
  message?: string;
}

export interface CancelDeliveryParams {
  deliveryOrderId: string;
  reason?: string;
}

export interface DeliveryCancelResult {
  success: boolean;
  message?: string;
}

export interface DeliveryStatusResult {
  status: 'PENDING' | 'PICKED_UP' | 'DELIVERING' | 'DELIVERED' | 'CANCELLED';
  courierName?: string;
  courierPhone?: string;
  currentLocation?: { longitude: number; latitude: number };
  estimatedDeliveryTime?: number;
}

export interface CalculateFeeParams {
  shopLongitude: number;
  shopLatitude: number;
  recipientLongitude: number;
  recipientLatitude: number;
  weight: number;
}

export interface DeliveryFeeResult {
  fee: number; // 分
  distance: number; // 米
  estimatedTime: number; // 分钟
  description: string;
}
