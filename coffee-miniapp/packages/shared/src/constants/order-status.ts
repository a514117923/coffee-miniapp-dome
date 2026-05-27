// 订单状态枚举
export enum OrderStatus {
  PENDING_PAYMENT = 1,   // 待支付
  PAID_PENDING = 2,      // 已支付/待制作
  MAKING = 3,            // 制作中
  PENDING_PICKUP = 4,    // 待取餐
  COMPLETED = 5,         // 已完成
  CANCELLED = 6,         // 已取消
  REFUNDED = 7,          // 已退款
}

export const OrderStatusLabels: Record<OrderStatus, string> = {
  [OrderStatus.PENDING_PAYMENT]: '待支付',
  [OrderStatus.PAID_PENDING]: '待制作',
  [OrderStatus.MAKING]: '制作中',
  [OrderStatus.PENDING_PICKUP]: '待取餐',
  [OrderStatus.COMPLETED]: '已完成',
  [OrderStatus.CANCELLED]: '已取消',
  [OrderStatus.REFUNDED]: '已退款',
};
