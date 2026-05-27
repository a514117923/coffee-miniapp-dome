import { PaymentMethod } from '../constants';

export interface ICreatePaymentDto {
  orderId: number;
  paymentMethod: PaymentMethod;
}

export interface IPaymentResult {
  success: boolean;
  paymentNo: string;
  thirdPartyNo?: string;
  payUrl?: string;  // 支付跳转URL（支付宝）
}

export interface IPaymentCallbackResult {
  success: boolean;
  orderNo: string;
  thirdPartyNo: string;
  amount: number;
}

export interface IRefundDto {
  orderId: number;
  amount: number;
  reason?: string;
}
