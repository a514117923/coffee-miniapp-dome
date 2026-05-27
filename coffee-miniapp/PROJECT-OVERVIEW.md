# CoffeeNow 咖啡点单小程序 — 项目交付概览

## TL;DR

参考瑞幸咖啡小程序 1:1 还原的完整点单系统，包含小程序前端、后台管理系统和后端 API，所有第三方接口均已编写代码模板+注释，使用本地模拟替代。

## 交付状态

| 模块 | 状态 | 说明 |
|------|------|------|
| 后端 API (NestJS) | ✅ 已完成 | 50+ 接口，12 个模块，编译零错误 |
| 数据库 (MySQL + Prisma) | ✅ 已完成 | 20+ 表，迁移+种子数据 |
| 小程序前端 (Taro3) | ✅ 核心完成 | 4 个核心页面 + 9 个二级页面 |
| 后台管理 (React+AntD) | ✅ 核心完成 | 看板/商品/订单/优惠券 + 6 个管理页面 |
| Docker 编排 | ✅ 已完成 | MySQL + Redis + Nginx |

## 项目结构

```
coffee-miniapp/
├── packages/
│   ├── shared/          # 共享类型 + 常量
│   ├── server/          # NestJS 后端
│   │   ├── prisma/      # Schema + 种子数据
│   │   └── src/
│   │       ├── common/  # 守卫/过滤器/拦截器/装饰器
│   │       ├── modules/ # 12个业务模块
│   │       └── thirdparty/ # 第三方模拟层
│   ├── miniapp/         # Taro3 小程序
│   │   └── src/
│   │       ├── pages/   # 13个页面
│   │       ├── services/# API + 请求封装
│   │       └── store/   # Zustand 状态管理
│   └── admin/           # React 后台管理
│       └── src/
│           ├── pages/   # 16个页面
│           ├── services/# API + 请求封装
│           └── layouts/ # 侧边栏布局
├── docker/              # Docker Compose
└── deliverables/        # PRD/UI设计/技术选型/架构设计文档
```

## 启动方式

```bash
# 1. 启动后端
cd packages/server
pnpm install
npx nest build
node dist/main.js
# API: http://localhost:3000/api

# 2. 启动后台管理
cd packages/admin
pnpm install
pnpm dev
# 访问: http://localhost:5173
# 账号: admin / admin123

# 3. 启动小程序
cd packages/miniapp
pnpm install
pnpm dev:weapp   # 微信小程序
pnpm dev:h5      # H5 预览
```

## 数据库

- MySQL: localhost:3306, root/root123456, 数据库 coffee_now
- 20+ 表已迁移，种子数据已写入

## API 列表

### 用户端 (25+)
- POST /api/v1/auth/wx-login — 微信登录
- GET /api/v1/products — 商品菜单
- POST /api/v1/orders — 创建订单
- POST /api/v1/payments/create — 发起支付
- GET /api/v1/user/profile — 用户资料
- GET/POST /api/v1/user/addresses — 收货地址
- POST /api/v1/marketing/recharge — 会员充值
- POST /api/v1/delivery/calculate-fee — 计算配送费
- ...

### 后台管理 (25+)
- POST /api/admin/auth/login — 管理员登录
- GET /api/admin/dashboard/overview — 数据概览
- CRUD /api/admin/products — 商品管理
- CRUD /api/admin/orders — 订单管理
- CRUD /api/admin/marketing/coupons — 优惠券
- CRUD /api/admin/brand — 品牌管理
- CRUD /api/admin/system — 系统设置
- ...

## 第三方模拟

| 模块 | 第三方服务 | 模拟策略 |
|------|-----------|---------|
| 支付 | 微信支付/支付宝 | 策略模式，本地模拟支付成功回调 |
| 配送 | 美团配送 | 适配器模板+注释，本地模拟状态流转 |
| 打印 | 飞鹅打印机 | ESC/POS 指令模板+注释，本地模拟打印记录 |
| 短信 | 阿里云短信 | 代码模板+注释，本地日志输出验证码 |
| 存储 | 阿里云OSS | Provider 模板+注释，本地文件存储 |

## 已知事项

1. 部分二级页面为占位实现（如地址编辑、收藏等）
2. 小程序 TabBar 图标需替换为实际图标文件
3. 后台管理 ECharts 图表需安装 echarts 依赖后渲染
4. 生产部署需配置真实第三方密钥并切换模拟开关
