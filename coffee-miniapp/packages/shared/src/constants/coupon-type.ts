// 优惠券类型枚举
export enum CouponType {
  FULL_REDUCTION = 1,  // 满减券
  DISCOUNT = 2,        // 折扣券
  NEW_USER = 3,        // 新人券
}

export enum UserCouponStatus {
  UNUSED = 1,     // 未使用
  USED = 2,       // 已使用
  EXPIRED = 3,    // 已过期
}
