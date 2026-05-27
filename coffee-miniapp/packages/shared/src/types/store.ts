export interface IStore {
  id: number;
  brandId: number;
  name: string;
  address: string;
  longitude: number;
  latitude: number;
  phone?: string;
  businessHours?: string;
  status: number;  // 0休息 1营业 2装修
}

export interface INearbyStoreQuery {
  longitude: number;
  latitude: number;
  radius?: number;  // km，默认5
}
