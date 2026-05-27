import { DeliveryType } from '../constants';

export interface ICreateDeliveryDto {
  orderId: number;
  deliveryType: DeliveryType;
  addressId?: number;
  storeId: number;
}

export interface IDeliveryFeeDto {
  storeId: number;
  addressId: number;
}

export interface IDeliveryFeeResult {
  fee: number;
  estimatedTime: number;  // 分钟
  distance: number;       // km
}

export interface IDeliveryAdapter {
  createOrder(params: ICreateDeliveryDto): Promise<IDeliveryResult>;
  queryStatus(thirdPartyNo: string): Promise<IDeliveryStatusResult>;
  cancelOrder(thirdPartyNo: string): Promise<boolean>;
}

export interface IDeliveryResult {
  success: boolean;
  thirdPartyNo: string;
  estimatedTime: number;
}

export interface IDeliveryStatusResult {
  status: number;
  courierName?: string;
  courierPhone?: string;
}
