// 配送类型枚举
export enum DeliveryType {
  SELF = 'self',         // 门店自配送
  MEITUAN = 'meituan',   // 美团配送
}

export enum DeliveryStatus {
  PENDING = 1,       // 待接单
  ACCEPTED = 2,      // 已接单
  DELIVERING = 3,    // 配送中
  DELIVERED = 4,     // 已送达
  EXCEPTION = 5,     // 异常
}

export enum OrderType {
  PICKUP = 1,    // 自提
  DELIVERY = 2,  // 外送
}
