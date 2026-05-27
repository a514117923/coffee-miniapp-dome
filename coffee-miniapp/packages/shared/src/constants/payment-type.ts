// 支付类型枚举
export enum PaymentMethod {
  WECHAT = 'wechat',    // 微信支付
  ALIPAY = 'alipay',    // 支付宝
  BALANCE = 'balance',  // 余额支付
}

export enum PaymentStatus {
  PENDING = 1,   // 待支付
  SUCCESS = 2,   // 成功
  FAILED = 3,    // 失败
  REFUNDED = 4,  // 已退款
}
