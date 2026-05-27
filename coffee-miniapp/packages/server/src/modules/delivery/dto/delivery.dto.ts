import { IsString, IsNumber, IsOptional, IsEnum } from 'class-validator';
import { Transform } from 'class-transformer';

export class CalculateDeliveryFeeDto {
  @Transform(({ value }) => Number(value))
  @IsNumber()
  storeId: number;

  @Transform(({ value }) => (value ? Number(value) : undefined))
  @IsOptional()
  @IsNumber()
  addressId?: number;

  @Transform(({ value }) => (value ? Number(value) : undefined))
  @IsOptional()
  @IsNumber()
  lat?: number;

  @Transform(({ value }) => (value ? Number(value) : undefined))
  @IsOptional()
  @IsNumber()
  lng?: number;

  @Transform(({ value }) => (value ? Number(value) : undefined))
  @IsOptional()
  @IsNumber()
  orderAmount?: number;
}

export class CreateDeliveryDto {
  @IsString()
  orderId: string;

  @IsEnum(['MEITUAN', 'SELF'])
  deliveryType: 'MEITUAN' | 'SELF';
}
