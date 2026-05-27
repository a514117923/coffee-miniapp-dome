import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * 品牌上下文拦截器
 * 将 request.brandId 传递给后续 Service 层使用
 * 配合 BrandContextGuard 使用
 */
@Injectable()
export class BrandContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    // brandId 已由 BrandContextGuard 注入
    return next.handle();
  }
}
