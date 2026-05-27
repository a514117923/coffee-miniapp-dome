# CoffeeNow API 测试报告

> 日期：2026-05-22 (更新) | 环境：本地开发 | Node 18 + MySQL 8.0

## 测试概览

| 指标 | 值 |
|------|-----|
| 总端点数 | 29 |
| ✅ 通过 | 29 |
| ❌ 失败 | 0 |
| 通过率 | **100%** |

## 本次修复内容

### 🔧 Bug Fix #1: BigInt JSON 序列化
- **问题**: Prisma BigInt 字段无法被 `JSON.stringify` 序列化，导致所有返回 BigInt 字段的接口返回 500
- **根因**: JavaScript 原生不支持 `BigInt.prototype.toJSON`
- **修复**: 在 `main.ts` 添加 `(BigInt.prototype as any).toJSON = function() { return this.toString(); }`
- **影响范围**: 所有返回数据库记录的接口（全局修复）

### 🔧 Bug Fix #2: 搜索商品路由冲突
- **问题**: `GET /v1/products/search` 被 `GET /v1/products/:id` 提前匹配，"search" 被当作 id 参数
- **根因**: NestJS 路由按声明顺序匹配，`:id` 通配路由在 `search` 之前声明
- **修复**: 将 `search` 路由声明移到 `:id` 路由之前

### 🔧 Bug Fix #3: OrderController/PaymentController userId 获取失败
- **问题**: `@CurrentUser('userId')` 返回 undefined，导致 `BigInt(undefined)` 报错
- **根因**: `JwtAuthGuard` 直接设置 `request.user = payload`（JWT 原始 payload），payload 中字段为 `sub` 而非 `userId`
- **修复**: 将 `@CurrentUser('userId')` 改为 `@CurrentUser('sub')`

### 🔧 Bug Fix #4: 配送费 DTO 验证失败
- **问题**: `CalculateDeliveryFeeDto.storeId` 使用 `@IsNumber()` 验证器，前端传递字符串时验证失败
- **修复**: 添加 `@Transform(({ value }) => Number(value))` 自动转换字符串为数字
- **增强**: 支持直接通过 `lat/lng` 坐标计算配送费，不强制要求 `addressId`

### 🔧 Bug Fix #5: HttpExceptionFilter 日志增强
- **问题**: 非 HttpException 类型的错误（如 TypeError）被捕获后无日志，难以排查
- **修复**: 在 `HttpExceptionFilter` 中添加 `Logger` 记录未处理异常的详细信息

## 测试详情

### 📌 认证模块
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/v1/auth/wx-login` | POST | ✅ 201 |
| `/api/admin/auth/login` | POST | ✅ 201 |

### 📌 用户模块
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/v1/user/profile` | GET | ✅ 200 |
| `/api/v1/user/addresses` | GET | ✅ 200 |
| `/api/v1/user/wallet` | GET | ✅ 200 |
| `/api/v1/user/favorites` | GET | ✅ 200 |

### 📌 商品模块
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/v1/products` | GET | ✅ 200 |
| `/api/v1/products/:id` | GET | ✅ 200 |
| `/api/v1/products/search` | GET | ✅ 200 |

### 📌 营销模块
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/v1/marketing/coupons` | GET | ✅ 200 |
| `/api/v1/marketing/coupons/mine` | GET | ✅ 200 |
| `/api/v1/marketing/recharge/records` | GET | ✅ 200 |

### 📌 门店模块
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/v1/stores/nearby` | GET | ✅ 200 |
| `/api/v1/stores/:id` | GET | ✅ 200 |

### 📌 配送模块
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/v1/delivery/calculate-fee` | POST | ✅ 201 |

### 📌 订单模块
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/v1/orders` | GET | ✅ 200 |

### 📌 后台管理
| 端点 | 方法 | 状态 |
|------|------|------|
| `/api/admin/categories` | GET | ✅ 200 |
| `/api/admin/products` | GET | ✅ 200 |
| `/api/admin/orders` | GET | ✅ 200 |
| `/api/admin/stores` | GET | ✅ 200 |
| `/api/admin/brand` | GET | ✅ 200 |
| `/api/admin/marketing/coupons` | GET | ✅ 200 |
| `/api/admin/marketing/recharge/stats` | GET | ✅ 200 |
| `/api/admin/dashboard/overview` | GET | ✅ 200 |
| `/api/admin/dashboard/order-trend` | GET | ✅ 200 |
| `/api/admin/dashboard/product-ranking` | GET | ✅ 200 |
| `/api/admin/system/admin-users` | GET | ✅ 200 |
| `/api/admin/system/roles` | GET | ✅ 200 |
| `/api/admin/system/logs` | GET | ✅ 200 |

## 修改的文件清单

1. `packages/server/src/main.ts` — 添加 BigInt.prototype.toJSON 全局序列化支持
2. `packages/server/src/common/filters/http-exception.filter.ts` — 添加 Logger 和错误日志
3. `packages/server/src/modules/product/product.controller.ts` — 调整路由声明顺序（search 在 :id 之前）
4. `packages/server/src/modules/order/order.controller.ts` — `@CurrentUser('userId')` → `@CurrentUser('sub')`
5. `packages/server/src/modules/payment/payment.controller.ts` — `@CurrentUser('userId')` → `@CurrentUser('sub')`
6. `packages/server/src/modules/delivery/dto/delivery.dto.ts` — 添加 `@Transform` 自动类型转换
7. `packages/server/src/modules/delivery/delivery.service.ts` — 支持 lat/lng 坐标直接计算配送费
8. `packages/server/src/modules/marketing/marketing.service.ts` — 移除调试代码
