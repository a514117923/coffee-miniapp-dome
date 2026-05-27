import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

/**
 * 品牌上下文守卫
 * 从 JWT Token 中提取 brandId，注入到 request.brandId
 * 用于多品牌数据隔离，所有 Service 查询自动附加 brandId 条件
 */
@Injectable()
export class BrandContextGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (user?.brandId) {
      request.brandId = user.brandId;
    }

    return true;
  }
}
