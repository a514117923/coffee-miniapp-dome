/**
 * 打印机适配器接口
 * 支持不同品牌/协议的热敏打印机
 */
export interface IPrinterAdapter {
  /** 打印内容 */
  print(printerId: string, content: PrintContent): Promise<PrintResult>;

  /** 查询打印机状态 */
  queryStatus(printerId: string): Promise<PrinterStatus>;
}

export interface PrintContent {
  type: 'RECEIPT' | 'KITCHEN';
  orderId: string;
  orderNo: string;
  storeName: string;
  items: Array<{
    name: string;
    spec?: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  discountAmount: number;
  payAmount: number;
  payType: string;
  orderType: string;
  createTime: string;
  remark?: string;
}

export interface PrintResult {
  success: boolean;
  printTaskId?: string;
  message?: string;
}

export interface PrinterStatus {
  online: boolean;
  paperStatus: 'NORMAL' | 'LOW' | 'OUT';
  message?: string;
}
