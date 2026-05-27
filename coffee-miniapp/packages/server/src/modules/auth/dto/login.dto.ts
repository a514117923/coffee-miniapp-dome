import { IsNotEmpty, IsString } from 'class-validator';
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
