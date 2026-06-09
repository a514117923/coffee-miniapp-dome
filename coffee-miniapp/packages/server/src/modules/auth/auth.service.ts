import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma.service';
import { ConfigService } from '@nestjs/config';
import { WxLoginDto, PhoneLoginDto, SmsLoginDto } from './dto/login.dto';
import { AdminLoginDto } from './dto/admin-login.dto';
import * as bcrypt from 'bcryptjs';
import * as nanoid from 'nanoid';

/** 内存验证码存储（生产环境应使用 Redis） */
const smsCodeStore: Map<string, { code: string; expiresAt: number }> = new Map();

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * 微信小程序登录
   * 模拟模式：直接用 code 作为 openid 查找/创建用户
   */
  async wxLogin(dto: WxLoginDto) {
    let openid: string;
    const useMock = this.configService.get('USE_MOCK_WECHAT') === 'true';

    if (useMock) {
      openid = `mock_openid_${dto.code}`;
    } else {
      throw new Error('真实微信登录未配置，请设置 USE_MOCK_WECHAT=true');
    }

    const brandId = BigInt(dto.brandId || '1');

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
   * 手机号密码登录
   * 如果用户不存在且提供了密码，则自动注册
   */
  async phoneLogin(dto: PhoneLoginDto) {
    const brandId = BigInt(dto.brandId || '1');

    let user = await this.prisma.user.findFirst({
      where: { brandId, phone: dto.phone },
    });

    if (!user) {
      // 用户不存在，自动注册
      const hashedPassword = await bcrypt.hash(dto.password, 10);
      const openid = `phone_${dto.phone}_${Date.now()}`;

      user = await this.prisma.user.create({
        data: {
          brandId,
          openid,
          phone: dto.phone,
          password: hashedPassword,
          nickname: `用户${dto.phone.slice(-4)}`,
          avatarUrl: '',
          memberLevel: 1,
          points: 0,
          balance: 0,
        },
      });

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

      const token = this.generateToken(user.id, brandId, 'user');
      return { token, user: this.formatUser(user), isNewUser: true };
    }

    // 验证密码
    if (!user.password) {
      throw new UnauthorizedException('该账号未设置密码，请使用验证码登录');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    const token = this.generateToken(user.id, brandId, 'user');
    return { token, user: this.formatUser(user), isNewUser: false };
  }

  /**
   * 发送短信验证码
   * 模拟模式：固定验证码 123456，5分钟有效
   */
  async sendCode(phone: string) {
    // 模拟模式：生成固定验证码
    const code = '123456';
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5分钟

    smsCodeStore.set(phone, { code, expiresAt });

    // 清理过期验证码
    for (const [key, value] of smsCodeStore.entries()) {
      if (value.expiresAt < Date.now()) {
        smsCodeStore.delete(key);
      }
    }

    return { success: true, message: '验证码已发送（模拟模式，验证码为 123456）' };
  }

  /**
   * 短信验证码登录
   * 验证码正确后查找或创建用户
   */
  async smsLogin(dto: SmsLoginDto) {
    const brandId = BigInt(dto.brandId || '1');

    // 验证验证码
    const stored = smsCodeStore.get(dto.phone);
    if (!stored) {
      throw new BadRequestException('请先获取验证码');
    }
    if (stored.expiresAt < Date.now()) {
      smsCodeStore.delete(dto.phone);
      throw new BadRequestException('验证码已过期，请重新获取');
    }
    if (stored.code !== dto.code) {
      throw new BadRequestException('验证码错误');
    }

    // 验证通过，删除已使用的验证码
    smsCodeStore.delete(dto.phone);

    // 查找或创建用户
    let user = await this.prisma.user.findFirst({
      where: { brandId, phone: dto.phone },
    });

    if (!user) {
      const openid = `sms_${dto.phone}_${Date.now()}`;

      user = await this.prisma.user.create({
        data: {
          brandId,
          openid,
          phone: dto.phone,
          nickname: `用户${dto.phone.slice(-4)}`,
          avatarUrl: '',
          memberLevel: 1,
          points: 0,
          balance: 0,
        },
      });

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
