import { IsString, IsOptional, IsNumber, IsBoolean, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建收货地址 DTO
 *
 * 字段映射说明：
 * - contactName → 数据库字段 name（联系人姓名）
 * - contactPhone → 数据库字段 phone（联系人电话）
 * - detailAddress → 数据库字段 detail（详细地址）
 * - provinceName/cityName/districtName → 数据库字段 province/city/district
 */
export class CreateAddressDto {
  @ApiProperty({ description: '联系人姓名（映射到数据库 name 字段）' })
  @IsString()
  contactName: string;

  @ApiProperty({ description: '联系人电话（映射到数据库 phone 字段）' })
  @IsString()
  contactPhone: string;

  @IsOptional()
  @IsNumber()
  provinceId?: number;

  @IsOptional()
  @IsString()
  provinceName?: string;

  @IsOptional()
  @IsNumber()
  cityId?: number;

  @IsOptional()
  @IsString()
  cityName?: string;

  @IsOptional()
  @IsNumber()
  districtId?: number;

  @IsOptional()
  @IsString()
  districtName?: string;

  @ApiProperty({ description: '详细地址（映射到数据库 detail 字段）' })
  @IsString()
  detailAddress: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
}

export class UpdateAddressDto {
  @IsOptional()
  @IsString()
  contactName?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsNumber()
  provinceId?: number;

  @IsOptional()
  @IsString()
  provinceName?: string;

  @IsOptional()
  @IsNumber()
  cityId?: number;

  @IsOptional()
  @IsString()
  cityName?: string;

  @IsOptional()
  @IsNumber()
  districtId?: number;

  @IsOptional()
  @IsString()
  districtName?: string;

  @IsOptional()
  @IsString()
  detailAddress?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;
}
