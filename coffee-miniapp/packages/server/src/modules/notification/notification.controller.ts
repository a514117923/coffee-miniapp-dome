import { Controller, Post, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';

@ApiTags('通知')
@ApiBearerAuth()
@Controller('v1/notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('sms/send')
  @ApiOperation({ summary: '发送短信验证码' })
  sendSms(@Query('phone') phone: string) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    return this.notificationService.sendSmsCode(phone, code);
  }
}
