import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * 获取当前品牌ID（多品牌隔离）
 * 使用: @BrandContext() brandId
 */
export const BrandContext = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.brandId;
});
