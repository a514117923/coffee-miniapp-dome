import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma.service';
import { ConfigService } from '@nestjs/config';
import { WxLoginDto } from './dto/login.dto';
import { AdminLoginDto } from './dto/admin-login.dto';
import * as bcrypt from 'bcryptjs';
import * as nanoid from 'nanoid';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * 微信小程序登录
   * ⚠️ 模拟模式：直接用 code 作为 openid 查找/创建用户
   * 真实接入：调用微信 code2Session 接口获取 openid
   * 真实接入地址：GET https://api.weixin.qq.com/sns/jscode2session?appid=APPID&secret=SECRET&js_code=CODE&grant_type=authorization_code
   */
  async wxLogin(dto: WxLoginDto) {
    let openid: string;
    const useMock = this.configService.get('USE_MOCK_WECHAT') === 'true';

    if (useMock) {
      // 🔧 模拟模式：code 即为 openid
      openid = `mock_openid_${dto.code}`;
    } else {
      // ✅ 真实接入：调用微信接口
      // const wxResponse = await this.callWxCode2Session(dto.code, dto.brandId);
      // openid = wxResponse.openid;
      throw new Error('真实微信登录未配置，请设置 USE_MOCK_WECHAT=true');
    }

    const brandId = BigInt(dto.brandId || '1');

    // 查找或创建用户
    let user = await this.prisma.user.findUnique({
      where: { brandId_openid: { brandId, openid } },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          brandId,
          openid,
          nickname: `用户${nanoid.nanoid(6)}`,
          avatarUrl: '',
          memberLevel: 1,
          points: 0,
          balance: 0,
        },
      });

      // 创建会员记录
      const defaultLevel = await this.prisma.memberLevel.findFirst({
        where: { brandId, sort: 0 },
      });
      if (defaultLevel) {
        await this.prisma.member.create({
          data: {
            userId: user.id,
            levelId: defaultLevel.id,
          },
        });
      }
    }

    const token = this.generateToken(user.id, brandId, 'user');
    return { token, user: this.formatUser(user) };
  }

  /**
   * 后台管理员登录
   */
  async adminLogin(dto: AdminLoginDto) {
    const brandId = BigInt(dto.brandId || '1');

    const admin = await this.prisma.adminUser.findUnique({
      where: { brandId_username: { brandId, username: dto.username } },
      include: { roles: { include: { role: { include: { permissions: true } } } } },
    });

    if (!admin) throw new UnauthorizedException('用户名或密码错误');
    if (admin.status !== 1) throw new UnauthorizedException('账号已禁用');

    const isPasswordValid = await bcrypt.compare(dto.password, admin.password);
    if (!isPasswordValid) throw new UnauthorizedException('用户名或密码错误');

    const permissions = admin.roles.flatMap((ar) =>
      ar.role.permissions.map((p) => `${p.resource}:${p.action}`),
    );

    const token = this.generateToken(admin.id, brandId, 'admin', permissions);
    return {
      token,
      user: {
        id: admin.id.toString(),
        username: admin.username,
        realName: admin.realName,
        permissions,
      },
    };
  }

  private generateToken(
    userId: bigint,
    brandId: bigint,
    role: string,
    permissions: string[] = [],
  ) {
    const payload = {
      sub: userId.toString(),
      brandId: brandId.toString(),
      role,
      permissions,
    };
    return this.jwtService.sign(payload);
  }

  /**
   * ⚠️ 模拟：微信 code2Session
   * 真实接入实现示例：
   * private async callWxCode2Session(code: string, brandId: string) {
   *   const config = await this.prisma.brandConfig.findUnique({ where: { brandId: BigInt(brandId) } });
   *   const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${config.wechatAppId}&secret=${config.wechatAppSecret}&js_code=${code}&grant_type=authorization_code`;
   *   const response = await fetch(url);
   *   const data = await response.json();
   *   if (data.errcode) throw new UnauthorizedException('微信登录失败: ' + data.errmsg);
   *   return { openid: data.openid, unionid: data.unionid };
   * }
   */

  private formatUser(user: any) {
    return {
      id: user.id.toString(),
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      memberLevel: user.memberLevel,
      points: user.points,
      balance: Number(user.balance),
    };
  }
}
