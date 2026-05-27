export interface IUser {
  id: number;
  brandId: number;
  openid: string;
  unionid?: string;
  nickname?: string;
  avatarUrl?: string;
  phone?: string;
  memberLevel: number;
  points: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

export interface IAddress {
  id: number;
  userId: number;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  longitude?: number;
  latitude?: number;
  isDefault: boolean;
}
