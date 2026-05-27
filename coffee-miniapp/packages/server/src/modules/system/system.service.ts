import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class SystemService {
  constructor(private readonly prisma: PrismaService) {}

  /** 获取管理员列表 */
  async getAdminUsers(brandId: number, page = 1, pageSize = 20) {
    const [list, total] = await Promise.all([
      this.prisma.adminUser.findMany({
        where: { brandId },
        include: { roles: { include: { role: true } } },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.adminUser.count({ where: { brandId } }),
    ]);
    return { list, total, page, pageSize };
  }

  /** 创建管理员 */
  async createAdminUser(
    brandId: number,
    data: { username: string; password: string; realName: string; phone?: string; roleId?: number },
  ) {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const admin = await this.prisma.adminUser.create({
      data: {
        brandId,
        username: data.username,
        password: hashedPassword,
        realName: data.realName,
        phone: data.phone,
        status: 1,
      },
    });

    // 如果提供了 roleId，分配角色
    if (data.roleId) {
      await this.prisma.adminRole.create({
        data: {
          adminUserId: admin.id,
          roleId: data.roleId,
        },
      });
    }

    return admin;
  }

  /** 更新管理员 */
  async updateAdminUser(
    id: number,
    data: { realName?: string; phone?: string; roleId?: number; status?: number },
  ) {
    const admin = await this.prisma.adminUser.update({
      where: { id },
      data: {
        realName: data.realName,
        phone: data.phone,
        status: data.status,
      },
    });

    // 如果更新角色
    if (data.roleId) {
      await this.prisma.adminRole.deleteMany({ where: { adminUserId: id } });
      await this.prisma.adminRole.create({
        data: { adminUserId: id, roleId: data.roleId },
      });
    }

    return admin;
  }

  /** 重置管理员密码 */
  async resetPassword(id: number, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return this.prisma.adminUser.update({
      where: { id },
      data: { password: hashedPassword },
    });
  }

  /** 获取角色列表 */
  async getRoles(brandId: number) {
    return this.prisma.role.findMany({
      where: { brandId },
      include: {
        _count: { select: { adminUsers: true } },
        permissions: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** 创建角色 */
  async createRole(brandId: number, data: { name: string; code: string; permissions?: string[] }) {
    const role = await this.prisma.role.create({
      data: {
        brandId,
        name: data.name,
        code: data.code,
      },
    });

    // 创建权限记录
    if (data.permissions && data.permissions.length > 0) {
      for (const perm of data.permissions) {
        const [resource, action] = perm.split(':');
        if (resource && action) {
          await this.prisma.permission.create({
            data: { roleId: role.id, resource, action },
          });
        }
      }
    }

    return role;
  }

  /** 更新角色权限 */
  async updateRole(id: number, data: { name?: string; permissions?: string[] }) {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;

    await this.prisma.role.update({ where: { id }, data: updateData });

    if (data.permissions) {
      await this.prisma.permission.deleteMany({ where: { roleId: id } });
      for (const perm of data.permissions) {
        const [resource, action] = perm.split(':');
        if (resource && action) {
          await this.prisma.permission.create({
            data: { roleId: id, resource, action },
          });
        }
      }
    }

    return this.prisma.role.findUnique({ where: { id }, include: { permissions: true } });
  }

  /** 删除角色 */
  async deleteRole(id: number) {
    await this.prisma.permission.deleteMany({ where: { roleId: id } });
    await this.prisma.adminRole.deleteMany({ where: { roleId: id } });
    await this.prisma.role.delete({ where: { id } });
    return { success: true };
  }

  /** 记录操作日志 */
  async createLog(data: {
    userId: number;
    action: string;
    module: string;
    detail?: string;
    ip?: string;
    brandId: number;
  }) {
    return this.prisma.operationLog.create({
      data: {
        brandId: data.brandId,
        userId: data.userId,
        module: data.module,
        action: data.action,
        detail: data.detail,
        ip: data.ip,
      },
    });
  }

  /** 获取操作日志 */
  async getLogs(brandId: number, page = 1, pageSize = 20) {
    const [list, total] = await Promise.all([
      this.prisma.operationLog.findMany({
        where: { brandId },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.operationLog.count({ where: { brandId } }),
    ]);
    return { list, total, page, pageSize };
  }
}
