# 长期记忆

> 这里记录用户的偏好、项目约定和持久化信息。每次会话开始时读取。

## 用户偏好

- **项目服务管理**：不在 WorkBuddy 后台启动项目服务（nest、vite、taro watch 等），用户从 macOS 系统「终端.app」自行启动和管理。
- 项目目录：`/Users/kk/WorkBuddy/coffee-miniapp-dome/coffee-miniapp/`

## 项目启动命令（用户终端执行）

| 服务 | 目录 | 命令 |
|------|------|------|
| 后端 API | `coffee-miniapp/packages/server` | `npx nest start` |
| 后台管理 | `coffee-miniapp/packages/admin` | `npx vite --host 0.0.0.0` |
| 小程序 H5 | `coffee-miniapp/packages/miniapp` | `NODE_ENV=development npx taro build --type h5 --watch` |

## 访问地址

| 服务 | 地址 |
|------|------|
| 后端 API | http://localhost:3000/api |
| 后台管理 | http://localhost:5173 (admin/admin123) |
| 小程序 H5 | http://localhost:10086 |

## 项目状态

**迭代 v1.1 已完成**（2026-06-03）：下单全流程 + 充值功能 + 后台用户管理
- 全面测试 41 用例，83% 通过率，9 个问题已全部修复并回归验证通过
- 后端重启命令：`npx prisma generate && npx prisma db push && npx nest start`
