import { CouponType, UserCouponStatus } from '../constants';

export interface ICoupon {
  id: number;
  brandId: number;
  name: string;
  type: CouponType;
  threshold: number;
  discountValue: number;
  totalCount: number;
  usedCount: number;
  startTime: string;
  endTime: string;
  status: number;
}

export interface IUserCoupon {
  id: number;
  userId: number;
  couponId: number;
  coupon: ICoupon;
  status: UserCouponStatus;
  usedAt?: string;
  claimedAt: string;
}
