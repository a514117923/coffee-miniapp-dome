/**
 * 支付策略接口
 * 所有支付方式必须实现此接口
 * 真实接入时替换模拟实现即可
 */
export interface IPaymentStrategy {
  /**
   * 创建支付
   * @param orderId 订单ID
   * @param amount 支付金额
   * @param orderNo 订单号
   */
  createPayment(params: {
    orderId: string;
    amount: number;
    orderNo: string;
    brandId: string;
  }): Promise<IPaymentResult>;

  /**
   * 验证支付回调
   * @param data 回调数据
   */
  verifyCallback(data: any): Promise<ICallbackResult>;

  /**
   * 退款
   */
  refund(params: { paymentNo: string; amount: number; reason?: string }): Promise<IRefundResult>;
}

export interface IPaymentResult {
  success: boolean;
  paymentNo: string;
  thirdPartyNo: string;
  payUrl?: string;
}

export interface ICallbackResult {
  success: boolean;
  orderNo: string;
  thirdPartyNo: string;
  amount: number;
}

export interface IRefundResult {
  success: boolean;
  refundNo: string;
}
