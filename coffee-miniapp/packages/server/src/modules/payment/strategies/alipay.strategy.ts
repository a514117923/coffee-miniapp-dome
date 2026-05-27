import { Injectable } from '@nestjs/common';
import * as nanoid from 'nanoid';
import { IPaymentStrategy, IPaymentResult, ICallbackResult, IRefundResult } from './payment-strategy.interface';

/**
 * 支付宝策略 - 模拟实现
 *
 * ⚠️ 当前为模拟模式
 *
 * 真实接入步骤：
 * 1. 安装 alipay-sdk: npm install alipay-sdk
 * 2. 配置 alipay appId, privateKey, alipayPublicKey
 * 3. 实现如下方法：
 *
 * 真实接入代码示例：
 *
 * import AlipaySdk from 'alipay-sdk';
 *
 * @Injectable()
 * export class AlipayRealStrategy implements IPaymentStrategy {
 *   private alipaySdk: AlipaySdk;
 *
 *   constructor(config: BrandConfig) {
 *     this.alipaySdk = new AlipaySdk({
 *       appId: config.alipayAppId,
 *       privateKey: config.alipayPrivateKey,
 *       alipayPublicKey: config.alipayPublicKey,
 *     });
 *   }
 *
 *   async createPayment(params) {
 *     const result = await this.alipaySdk.pageExec('alipay.trade.create', {
 *       bizContent: { out_trade_no: params.orderNo, total_amount: params.amount, subject: `CoffeeNow订单` },
 *     });
 *     return { success: true, payUrl: result, ... };
 *   }
 * }
 */
@Injectable()
export class AlipayMockStrategy implements IPaymentStrategy {
  async createPayment(params: { orderId: string; amount: number; orderNo: string; brandId: string }): Promise<IPaymentResult> {
    console.log(`[模拟支付宝] 创建支付: 订单${params.orderNo}, 金额¥${params.amount}`);
    return {
      success: true,
      paymentNo: `MOCK_ALI_${nanoid.nanoid(16)}`,
      thirdPartyNo: `ALI${Date.now()}${nanoid.nanoid(6)}`,
      payUrl: `https://openapi.alipay.com/gateway.do?mock=1&orderNo=${params.orderNo}`,
    };
  }

  async verifyCallback(data: any): Promise<ICallbackResult> {
    console.log('[模拟支付宝] 回调验证:', JSON.stringify(data));
    return {
      success: true,
      orderNo: data.orderNo || '',
      thirdPartyNo: data.thirdPartyNo || `ALI_CB_${Date.now()}`,
      amount: data.amount || 0,
    };
  }

  async refund(params: { paymentNo: string; amount: number; reason?: string }): Promise<IRefundResult> {
    console.log(`[模拟支付宝] 退款: ${params.paymentNo}, 金额¥${params.amount}`);
    return {
      success: true,
      refundNo: `ALI_REFUND_${Date.now()}`,
    };
  }
}
