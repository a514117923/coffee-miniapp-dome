import { Injectable, Logger } from '@nestjs/common';
import {
  IPrinterAdapter,
  PrintContent,
  PrintResult,
  PrinterStatus,
} from './printer-adapter.interface';

/**
 * 飞鹅打印机适配器 — 模板代码
 *
 * 真实接入时需要：
 * 1. 注册飞鹅开放平台账号 http://www.feieyun.com
 * 2. 配置 USER、UKEY、打印机编号（SN）
 * 3. 实现签名算法（MD5）
 * 4. 调用飞鹅 HTTP API 发送打印指令
 *
 * 文档参考：http://www.feieyun.com/open-index.html
 */
@Injectable()
export class FeiePrinterAdapter implements IPrinterAdapter {
  private readonly logger = new Logger(FeiePrinterAdapter.name);

  // TODO: 真实接入时配置
  // private readonly user = process.env.FEIE_USER;
  // private readonly ukey = process.env.FEIE_UKEY;

  async print(printerId: string, content: PrintContent): Promise<PrintResult> {
    this.logger.log(`[飞鹅打印] 发送打印任务到打印机: ${printerId}`);

    /**
     * 真实接入代码模板：
     *
     * const timestamp = Math.floor(Date.now() / 1000);
     * const sign = md5(`${this.user}${this.ukey}${timestamp}`);
     *
     * // 生成 ESC/POS 指令
     * const escContent = this.generateEscPos(content);
     *
     * const response = await this.httpClient.post('http://api.feieyun.cn/Api/Open/', {
     *   user: this.user,
     *   stime: timestamp,
     *   sig: sign,
     *   apiname: 'Open_printMsg',
     *   sn: printerId,
     *   content: escContent,
     *   times: 1, // 打印份数
     * });
     *
     * return {
     *   success: response.data.ret === 0,
     *   printTaskId: response.data.data?.orderindex,
     *   message: response.data.msg,
     * };
     */

    // 本地模拟：记录打印日志
    this.logger.log(`[模拟打印] 订单 ${content.orderNo} 已发送到打印机 ${printerId}`);
    this.logger.debug(`[打印内容] ${JSON.stringify(content, null, 2)}`);

    return {
      success: true,
      printTaskId: `PRINT${Date.now()}`,
      message: '打印任务已发送（本地模拟）',
    };
  }

  async queryStatus(printerId: string): Promise<PrinterStatus> {
    this.logger.log(`[飞鹅打印] 查询打印机状态: ${printerId}`);

    /**
     * 真实接入代码模板：
     *
     * const timestamp = Math.floor(Date.now() / 1000);
     * const sign = md5(`${this.user}${this.ukey}${timestamp}`);
     *
     * const response = await this.httpClient.post('http://api.feieyun.cn/Api/Open/', {
     *   user: this.user,
     *   stime: timestamp,
     *   sig: sign,
     *   apiname: 'Open_queryPrinterStatus',
     *   sn: printerId,
     * });
     */

    return {
      online: true,
      paperStatus: 'NORMAL',
      message: '打印机在线（本地模拟）',
    };
  }

  /**
   * 生成 ESC/POS 打印指令模板
   * 真实接入时用于构建打印内容
   */
  private generateEscPos(content: PrintContent): string {
    let esc = '';
    esc += '<CB>*** ' + content.storeName + ' ***</CB><BR>';
    esc += '--------------------------------<BR>';
    esc += `订单号：${content.orderNo}<BR>`;
    esc += `类型：${content.orderType === 'PICKUP' ? '自提' : '外送'}<BR>`;
    esc += `时间：${content.createTime}<BR>`;
    esc += '================================<BR>';
    esc += '<B>商品明细</B><BR>';
    esc += '--------------------------------<BR>';

    for (const item of content.items) {
      const name = item.spec ? `${item.name}(${item.spec})` : item.name;
      esc += `${name} x${item.quantity}  ¥${(item.price / 100).toFixed(2)}<BR>`;
    }

    esc += '================================<BR>';
    esc += `合计：¥${(content.totalAmount / 100).toFixed(2)}<BR>`;
    if (content.discountAmount > 0) {
      esc += `优惠：-¥${(content.discountAmount / 100).toFixed(2)}<BR>`;
    }
    esc += `<B>实付：¥${(content.payAmount / 100).toFixed(2)}</B><BR>`;

    if (content.remark) {
      esc += '--------------------------------<BR>';
      esc += `备注：${content.remark}<BR>`;
    }

    esc += '<BR><CUT>';
    return esc;
  }
}
