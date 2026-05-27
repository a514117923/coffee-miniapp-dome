# CoffeeNow API Bug 修复报告

## 概要

修复了 5 个关键 Bug，将 API 端点测试通过率从 26/29 (89.7%) 提升至 **29/29 (100%)**。

## 修复清单

### 1. BigInt JSON 序列化（全局修复）
- **问题**: Prisma BigInt 主键无法被 `JSON.stringify` 序列化
- **影响**: 所有返回数据库记录的接口返回 500
- **修复**: `main.ts` 添加 `BigInt.prototype.toJSON = function() { return this.toString(); }`

### 2. 搜索商品路由冲突
- **问题**: `GET /v1/products/search` 被 `GET /v1/products/:id` 提前匹配
- **修复**: 将 search 路由声明移到 `:id` 路由之前

### 3. OrderController/PaymentController userId 获取失败
- **问题**: `@CurrentUser('userId')` 返回 undefined
- **根因**: JwtAuthGuard 设置 `request.user = payload`（JWT 原始字段是 `sub`）
- **修复**: `@CurrentUser('userId')` → `@CurrentUser('sub')`

### 4. 配送费 DTO 验证 + 坐标支持
- **问题**: `storeId` 字符串验证失败
- **修复**: 添加 `@Transform` 自动类型转换 + 支持 lat/lng 直接计算

### 5. HttpExceptionFilter 日志增强
- **问题**: 非 HttpException 错误无日志
- **修复**: 添加 Logger 记录未处理异常详细信息

## 测试结果

```
========== 📊 测试结果 ==========
✅ 通过: 29
❌ 失败: 0
总计: 29
通过率: 100%
```

## 修改文件

1. `packages/server/src/main.ts`
2. `packages/server/src/common/filters/http-exception.filter.ts`
3. `packages/server/src/modules/product/product.controller.ts`
4. `packages/server/src/modules/order/order.controller.ts`
5. `packages/server/src/modules/payment/payment.controller.ts`
6. `packages/server/src/modules/delivery/dto/delivery.dto.ts`
7. `packages/server/src/modules/delivery/delivery.service.ts`
8. `packages/server/src/modules/marketing/marketing.service.ts`
