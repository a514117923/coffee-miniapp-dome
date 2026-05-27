import { Injectable } from '@nestjs/common';
import * as nanoid from 'nanoid';
import { IPaymentStrategy, IPaymentResult, ICallbackResult, IRefundResult } from './payment-strategy.interface';

/**
 * 微信支付策略 - 模拟实现
 *
 * ⚠️ 当前为模拟模式，直接返回支付成功结果
 *
 * 真实接入步骤：
 * 1. 安装 wechatpay-node-v3: npm install wechatpay-node-v3
 * 2. 配置 wechat appId, mchId, apiKey, 证书路径
 * 3. 实现如下方法：
 *
 * 真实接入代码示例：
 *
 * import WxPay from 'wechatpay-node-v3';
 *
 * @Injectable()
 * export class WechatPayRealStrategy implements IPaymentStrategy {
 *   private wxpay: WxPay;
 *
 *   constructor(config: BrandConfig) {
 *     this.wxpay = new WxPay({
 *       appid: config.wechatAppId,
 *       mchid: config.wechatMchId,
 *       publicKey: fs.readFileSync(config.certPath),
 *       privateKey: fs.readFileSync(config.privateKeyPath),
 *     });
 *   }
 *
 *   async createPayment(params) {
 *     const result = await this.wxpay.transactions_jsapi({
 *       description: `CoffeeNow订单${params.orderNo}`,
 *       out_trade_no: params.orderNo,
 *       amount: { total: Math.round(params.amount * 100), currency: 'CNY' },
 *       payer: { openid: params.openid },
 *     });
 *     return { success: true, paymentNo: result.prepay_id, ... };
 *   }
 *
 *   async verifyCallback(data) {
 *     // 验证签名 + 解密回调数据
 *     const decrypted = this.wxpay.decipher_gcm(data.resource);
 *     return { success: true, orderNo: decrypted.out_trade_no, ... };
 *   }
 * }
 */
@Injectable()
export class WechatPayMockStrategy implements IPaymentStrategy {
  async createPayment(params: { orderId: string; amount: number; orderNo: string; brandId: string }): Promise<IPaymentResult> {
    console.log(`[模拟微信支付] 创建支付: 订单${params.orderNo}, 金额¥${params.amount}`);
    return {
      success: true,
      paymentNo: `MOCK_WX_${nanoid.nanoid(16)}`,
      thirdPartyNo: `WX${Date.now()}${nanoid.nanoid(6)}`,
    };
  }

  async verifyCallback(data: any): Promise<ICallbackResult> {
    console.log('[模拟微信支付] 回调验证:', JSON.stringify(data));
    return {
      success: true,
      orderNo: data.orderNo || '',
      thirdPartyNo: data.thirdPartyNo || `WX_CB_${Date.now()}`,
      amount: data.amount || 0,
    };
  }

  async refund(params: { paymentNo: string; amount: number; reason?: string }): Promise<IRefundResult> {
    console.log(`[模拟微信支付] 退款: ${params.paymentNo}, 金额¥${params.amount}`);
    return {
      success: true,
      refundNo: `WX_REFUND_${Date.now()}`,
    };
  }
}
