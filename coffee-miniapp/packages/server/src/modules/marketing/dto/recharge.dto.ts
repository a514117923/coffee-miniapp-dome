import { IsNumber, Min } from 'class-validator';

export class RechargeDto {
  /** 充值金额（分），最低 1 分 */
  @IsNumber()
  @Min(1)
  amount: number;
}

export class RechargeTierDto {
  /** 充值档位ID */
  @IsNumber()
  tierId: number;
}
