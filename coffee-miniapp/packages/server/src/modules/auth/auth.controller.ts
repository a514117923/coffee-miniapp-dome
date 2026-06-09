import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { WxLoginDto, PhoneLoginDto, SendCodeDto, SmsLoginDto } from './dto/login.dto';
import { AdminLoginDto } from './dto/admin-login.dto';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('认证')
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('v1/auth/wx-login')
  @ApiOperation({ summary: '微信小程序登录' })
  wxLogin(@Body() dto: WxLoginDto) {
    return this.authService.wxLogin(dto);
  }

  @Public()
  @Post('v1/auth/phone-login')
  @ApiOperation({ summary: '手机号密码登录' })
  phoneLogin(@Body() dto: PhoneLoginDto) {
    return this.authService.phoneLogin(dto);
  }

  @Public()
  @Post('v1/auth/send-code')
  @ApiOperation({ summary: '发送短信验证码' })
  sendCode(@Body() dto: SendCodeDto) {
    return this.authService.sendCode(dto.phone);
  }

  @Public()
  @Post('v1/auth/sms-login')
  @ApiOperation({ summary: '短信验证码登录' })
  smsLogin(@Body() dto: SmsLoginDto) {
    return this.authService.smsLogin(dto);
  }

  @Public()
  @Post('admin/auth/login')
  @ApiOperation({ summary: '后台管理员登录' })
  adminLogin(@Body() dto: AdminLoginDto) {
    return this.authService.adminLogin(dto);
  }
}
