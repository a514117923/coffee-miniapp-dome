import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SystemService } from './system.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('后台 - 系统设置')
@ApiBearerAuth()
@Controller('admin/system')
export class SystemController {
  constructor(private readonly systemService: SystemService) {}

  // ===== 管理员管理 =====

  @Get('admin-users')
  @ApiOperation({ summary: '获取管理员列表' })
  getAdminUsers(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.systemService.getAdminUsers(
      user.brandId,
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }

  @Post('admin-users')
  @ApiOperation({ summary: '创建管理员' })
  createAdminUser(
    @CurrentUser() user: any,
    @Body() body: { username: string; password: string; realName: string; phone?: string; roleId: number },
  ) {
    return this.systemService.createAdminUser(user.brandId, body);
  }

  @Put('admin-users/:id')
  @ApiOperation({ summary: '更新管理员' })
  updateAdminUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { realName?: string; phone?: string; roleId?: number; status?: number },
  ) {
    return this.systemService.updateAdminUser(id, body);
  }

  @Put('admin-users/:id/reset-password')
  @ApiOperation({ summary: '重置管理员密码' })
  resetPassword(@Param('id', ParseIntPipe) id: number, @Body('password') password: string) {
    return this.systemService.resetPassword(id, password);
  }

  // ===== 角色权限 =====

  @Get('roles')
  @ApiOperation({ summary: '获取角色列表' })
  getRoles(@CurrentUser() user: any) {
    return this.systemService.getRoles(user.brandId);
  }

  @Post('roles')
  @ApiOperation({ summary: '创建角色' })
  createRole(
    @CurrentUser() user: any,
    @Body() body: { name: string; code: string; permissions: string[] },
  ) {
    return this.systemService.createRole(user.brandId, body);
  }

  @Put('roles/:id')
  @ApiOperation({ summary: '更新角色' })
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { name?: string; permissions?: string[] },
  ) {
    return this.systemService.updateRole(id, body);
  }

  @Delete('roles/:id')
  @ApiOperation({ summary: '删除角色' })
  deleteRole(@Param('id', ParseIntPipe) id: number) {
    return this.systemService.deleteRole(id);
  }

  // ===== 操作日志 =====

  @Get('logs')
  @ApiOperation({ summary: '获取操作日志' })
  getLogs(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.systemService.getLogs(
      user.brandId,
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }
}
