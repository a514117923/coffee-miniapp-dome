import { OrderStatus, OrderType, PaymentMethod, PaymentStatus } from '../constants';

export interface IOrder {
  id: number;
  orderNo: string;
  brandId: number;
  userId: number;
  storeId: number;
  orderType: OrderType;
  status: OrderStatus;
  totalAmount: number;
  discountAmount: number;
  packAmount: number;
  deliveryFee: number;
  payAmount: number;
  couponId?: number;
  pickupCode?: string;
  remark?: string;
  addressSnapshot?: IAddressSnapshot;
  paidAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
  items: IOrderItem[];
  payment?: IPayment;
  delivery?: IDelivery;
}

export interface IOrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  specsJson: Record<string, any>;
  subtotal: number;
}

export interface IAddressSnapshot {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  longitude?: number;
  latitude?: number;
}

export interface IPayment {
  id: number;
  orderId: number;
  paymentNo?: string;
  paymentMethod: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  thirdPartyNo?: string;
  paidAt?: string;
}

export interface IDelivery {
  id: number;
  orderId: number;
  deliveryType: string;
  status: number;
  courierName?: string;
  courierPhone?: string;
  thirdPartyNo?: string;
  estimatedTime?: number;
  deliveryFee: number;
}

export interface ICreateOrderDto {
  storeId: number;
  orderType: OrderType;
  items: {
    productId: number;
    quantity: number;
    specs: { specId: number; optionId: number }[];
  }[];
  couponId?: number;
  addressId?: number;
  remark?: string;
}
