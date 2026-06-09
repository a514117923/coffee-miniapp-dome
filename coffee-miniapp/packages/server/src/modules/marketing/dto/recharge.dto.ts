import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RechargeDto {
  @ApiProperty({ description: '充值金额（单位：分）。如充值 100 元应传 10000', example: 10000 })
  @IsNumber()
  @Min(1)
  amount: number;
}

export class RechargeTierDto {
  /** 充值档位ID */
  @IsNumber()
  tierId: number;
}
