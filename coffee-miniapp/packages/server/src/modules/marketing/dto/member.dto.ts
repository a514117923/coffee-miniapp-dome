import { IsString, IsOptional, IsInt, IsIn, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateMemberDto {
  @ApiPropertyOptional({ description: '昵称' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  nickname?: string;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ description: '会员等级', enum: [1, 2, 3, 4] })
  @IsOptional()
  @IsInt()
  @IsIn([1, 2, 3, 4])
  memberLevel?: number;
}

export class UpdateMemberStatusDto {
  @ApiPropertyOptional({ description: '状态', enum: [0, 1] })
  @IsInt()
  @IsIn([0, 1])
  status: number;
}
