import { Module } from '@nestjs/common';

/**
 * 第三方模拟层模块
 * 集中管理所有第三方服务的模拟实现
 * 配置 USE_MOCK_XXX=true/false 切换模拟/真实模式
 */
@Module({})
export class ThirdpartyModule {}
