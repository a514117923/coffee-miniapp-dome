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
 * 美团配送适配器 — 模板代码
 *
 * 真实接入时需要：
 * 1. 安装美团配送 SDK 或使用 HTTP 客户端
 * 2. 配置 appId、appSecret、shopId 等参数
 * 3. 实现签名算法（美团开放平台规范）
 * 4. 处理回调通知（骑手接单、取餐、送达等）
 *
 * 文档参考：https://peisong.meituan.com/openapi
 */
@Injectable()
export class MeituanDeliveryAdapter implements IDeliveryAdapter {
  private readonly logger = new Logger(MeituanDeliveryAdapter.name);

  // TODO: 真实接入时注入配置
  // private readonly appId = process.env.MEITUAN_APP_ID;
  // private readonly appSecret = process.env.MEITUAN_APP_SECRET;
  // private readonly shopId = process.env.MEITUAN_SHOP_ID;

  async createOrder(params: CreateDeliveryParams): Promise<DeliveryOrderResult> {
    this.logger.log(`[美团配送] 创建配送订单: ${params.orderId}`);

    /**
     * 真实接入代码模板：
     *
     * const response = await this.httpClient.post('/api/order/create', {
     *   app_key: this.appId,
     *   timestamp: Date.now(),
     *   sign: this.generateSign(params),
     *   data: {
     *     order_id: params.orderId,
     *     shop_id: this.shopId,
     *     delivery_sign: crypto.randomBytes(16).toString('hex'),
     *     sender: {
     *       name: params.shopName,
     *       phone: params.shopPhone,
     *       address: params.shopAddress,
     *       lng: params.shopLongitude,
     *       lat: params.shopLatitude,
     *     },
     *     receiver: {
     *       name: params.recipientName,
     *       phone: params.recipientPhone,
     *       address: params.recipientAddress,
     *       lng: params.recipientLongitude,
     *       lat: params.recipientLatitude,
     *     },
     *     goods: [{
     *       name: params.goodsDescription,
     *       weight: params.goodsWeight,
     *       count: 1,
     *     }],
     *   },
     * });
     *
     * return {
     *   success: response.data.code === 0,
     *   deliveryOrderId: response.data.data.mt_peisong_id,
     *   message: response.data.msg,
     * };
     */

    // 本地模拟：返回模拟配送单号
    return {
      success: true,
      deliveryOrderId: `MT${Date.now()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      courierName: '张师傅（模拟）',
      courierPhone: '138****8888',
      estimatedDeliveryTime: 30,
      message: '配送单创建成功（本地模拟）',
    };
  }

  async cancelOrder(params: CancelDeliveryParams): Promise<DeliveryCancelResult> {
    this.logger.log(`[美团配送] 取消配送订单: ${params.deliveryOrderId}`);

    /**
     * 真实接入代码模板：
     *
     * const response = await this.httpClient.post('/api/order/cancel', {
     *   app_key: this.appId,
     *   timestamp: Date.now(),
     *   sign: this.generateSign({ deliveryOrderId: params.deliveryOrderId }),
     *   data: {
     *     mt_peisong_id: params.deliveryOrderId,
     *     cancel_reason_id: 1,
     *     cancel_reason: params.reason || '用户取消',
     *   },
     * });
     */

    return {
      success: true,
      message: '配送单已取消（本地模拟）',
    };
  }

  async queryStatus(deliveryOrderId: string): Promise<DeliveryStatusResult> {
    this.logger.log(`[美团配送] 查询配送状态: ${deliveryOrderId}`);

    /**
     * 真实接入代码模板：
     *
     * const response = await this.httpClient.get('/api/order/query', {
     *   params: {
     *     app_key: this.appId,
     *     mt_peisong_id: deliveryOrderId,
     *   },
     * });
     *
     * const statusMap = {
     *   10: 'PENDING',
     *   20: 'PICKED_UP',
     *   30: 'DELIVERING',
     *   40: 'DELIVERED',
     *   50: 'CANCELLED',
     * };
     */

    // 模拟：返回配送中状态
    return {
      status: 'DELIVERING',
      courierName: '张师傅（模拟）',
      courierPhone: '138****8888',
      currentLocation: { longitude: 116.397428, latitude: 39.90923 },
      estimatedDeliveryTime: 15,
    };
  }

  async calculateFee(params: CalculateFeeParams): Promise<DeliveryFeeResult> {
    this.logger.log(`[美团配送] 计算配送费`);

    /**
     * 真实接入代码模板：
     *
     * const response = await this.httpClient.post('/api/order/evaluate', {
     *   app_key: this.appId,
     *   data: {
     *     sender: { lng: params.shopLongitude, lat: params.shopLatitude },
     *     receiver: { lng: params.recipientLongitude, lat: params.recipientLatitude },
     *   },
     * });
     */

    // 本地模拟：按距离阶梯计费
    const distance = this.calculateDistance(
      params.shopLatitude, params.shopLongitude,
      params.recipientLatitude, params.recipientLongitude,
    );

    let fee: number;
    if (distance <= 1000) fee = 500;       // 1km内5元
    else if (distance <= 3000) fee = 800;   // 1-3km 8元
    else if (distance <= 5000) fee = 1200;  // 3-5km 12元
    else fee = 1200 + Math.ceil((distance - 5000) / 1000) * 200; // 超过5km每km加2元

    return {
      fee,
      distance: Math.round(distance),
      estimatedTime: Math.ceil(distance / 300) + 10, // 约300m/min + 10min取餐
      description: `配送距离${(distance / 1000).toFixed(1)}km，配送费${(fee / 100).toFixed(0)}元`,
    };
  }

  /** 计算两点间距离（米）— Haversine 公式 */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // 地球半径（米）
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
