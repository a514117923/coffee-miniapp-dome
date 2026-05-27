import { IsNumber, IsString, IsOptional, IsDateString, Min } from 'class-validator';

export class CreateCouponTemplateDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  type: 'FIXED' | 'PERCENT' | 'FREE_DELIVERY';

  @IsNumber()
  @Min(0)
  value: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minOrderAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxDiscount?: number;

  @IsNumber()
  @Min(1)
  totalQuantity: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  perUserLimit?: number;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;
}

export class ClaimCouponDto {
  @IsNumber()
  couponId: number;
}
