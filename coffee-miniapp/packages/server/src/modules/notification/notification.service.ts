import { Injectable, Logger } from '@nestjs/common';

/**
 * 通知服务 — 统一消息推送
 * 支持短信、微信模板消息、WebSocket 实时通知
 */
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  /** 发送短信验证码（本地模拟） */
  async sendSmsCode(phone: string, code: string): Promise<boolean> {
    this.logger.log(`[短信模拟] 发送验证码到 ${phone}: ${code}`);

    /**
     * 真实接入代码模板（阿里云短信）：
     *
     * const Client = require('@alicloud/dysmsapi20170525');
     * const client = new Client({
     *   accessKeyId: process.env.ALI_SMS_ACCESS_KEY,
     *   accessKeySecret: process.env.ALI_SMS_SECRET,
     * });
     *
     * await client.sendSms({
     *   phoneNumbers: phone,
     *   signName: 'CoffeeNow',
     *   templateCode: 'SMS_123456',
     *   templateParam: JSON.stringify({ code }),
     * });
     */

    return true;
  }

  /** 发送微信模板消息（本地模拟） */
  async sendWxTemplateMessage(
    openid: string,
    templateId: string,
    data: Record<string, { value: string }>,
  ): Promise<boolean> {
    this.logger.log(`[微信消息模拟] 发送模板消息到 ${openid}, 模板: ${templateId}`);

    /**
     * 真实接入代码模板：
     *
     * await this.wechatService.sendTemplateMessage({
     *   touser: openid,
     *   template_id: templateId,
     *   data,
     * });
     */

    return true;
  }

  /** 发送订单状态变更通知 */
  async notifyOrderStatus(
    userId: number,
    orderNo: string,
    status: string,
    openid?: string,
  ): Promise<void> {
    const statusMap: Record<string, string> = {
      CONFIRMED: '商家已接单',
      PREPARING: '制作中',
      READY: '制作完成，请取餐',
      DELIVERING: '骑手正在配送',
      COMPLETED: '订单已完成',
      CANCELLED: '订单已取消',
    };

    const message = statusMap[status] || `订单状态更新: ${status}`;
    this.logger.log(`[通知] 用户${userId} 订单${orderNo} ${message}`);

    // 模拟微信模板消息推送
    if (openid) {
      await this.sendWxTemplateMessage(openid, 'ORDER_STATUS_TEMPLATE', {
        orderNo: { value: orderNo },
        status: { value: message },
        time: { value: new Date().toLocaleString('zh-CN') },
      });
    }
  }
}
