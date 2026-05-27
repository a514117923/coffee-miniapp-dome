// 商品相关类型

export interface IProduct {
  id: number;
  brandId: number;
  categoryId: number;
  name: string;
  description?: string;
  imageUrl: string;
  basePrice: number;
  status: number;
  sortOrder: number;
  specs: IProductSpec[];
  category?: ICategory;
}

export interface ICategory {
  id: number;
  brandId: number;
  name: string;
  icon?: string;
  sortOrder: number;
  status: number;
}

export interface IProductSpec {
  id: number;
  productId: number;
  name: string;        // 杯型/温度/甜度
  isRequired: boolean;
  sortOrder: number;
  options: ISpecOption[];
}

export interface ISpecOption {
  id: number;
  specId: number;
  name: string;        // 大杯/热/少糖
  extraPrice: number;
  isDefault: boolean;
}

export interface ICartItem {
  productId: number;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  selectedSpecs: {
    specId: number;
    specName: string;
    optionId: number;
    optionName: string;
    extraPrice: number;
  }[];
  subtotal: number;
}
