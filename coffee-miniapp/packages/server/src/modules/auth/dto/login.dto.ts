import { IsNotEmpty, IsString, IsOptional, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class WxLoginDto {
  @ApiProperty({ description: '微信登录凭证 code' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: '品牌ID', required: false })
  @IsString()
  brandId?: string;
}

export class PhoneLoginDto {
  @ApiProperty({ description: '手机号' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiProperty({ description: '密码' })
  @IsNotEmpty()
  @IsString()
  password: string;

  @ApiProperty({ description: '品牌ID', required: false })
  @IsOptional()
  @IsString()
  brandId?: string;
}

export class SendCodeDto {
  @ApiProperty({ description: '手机号' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string;
}

export class SmsLoginDto {
  @ApiProperty({ description: '手机号' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiProperty({ description: '验证码' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: '品牌ID', required: false })
  @IsOptional()
  @IsString()
  brandId?: string;
}
