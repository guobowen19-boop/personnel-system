import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { LoginSchema, RegisterSchema } from '@personnel/shared';
import type { LoginInput, RegisterInput } from '@personnel/shared';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private auditService: AuditService,
  ) {}

  async login(input: LoginInput, ip?: string) {
    const parsed = LoginSchema.safeParse(input);
    if (!parsed.success) {
      throw new BadRequestException({
        message: '输入数据校验失败',
        errors: parsed.error.errors,
      });
    }

    const user = await this.prisma.user.findUnique({
      where: { username: parsed.data.username },
    });
    if (!user) throw new UnauthorizedException('用户名或密码错误');

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('用户名或密码错误');

    await this.auditService.log({
      userId: user.id,
      action: 'LOGIN',
      resource: 'auth',
      detail: { username: user.username },
      ip,
    });

    const accessToken = this.jwtService.sign({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        employeeId: user.employeeId,
      },
    };
  }

  async register(input: RegisterInput) {
    const parsed = RegisterSchema.safeParse(input);
    if (!parsed.success) {
      throw new BadRequestException({
        message: '输入数据校验失败',
        errors: parsed.error.errors,
      });
    }

    const existing = await this.prisma.user.findUnique({
      where: { username: parsed.data.username },
    });
    if (existing) throw new ConflictException('用户名已存在');

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const user = await this.prisma.user.create({
      data: {
        username: parsed.data.username,
        passwordHash,
        role: 'EMPLOYEE',
      },
      select: { id: true, username: true, role: true },
    });

    return user;
  }

  async refresh(refreshToken: string) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: { select: { id: true, username: true, role: true, employeeId: true } } },
    });

    if (!stored || stored.revoked || new Date() > stored.expiresAt) {
      throw new UnauthorizedException('Refresh Token无效或已过期');
    }

    // Revoke old token
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    const newAccessToken = this.jwtService.sign({
      sub: stored.user.id,
      username: stored.user.username,
      role: stored.user.role,
    });

    const newRefreshToken = await this.generateRefreshToken(stored.user.id);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: stored.user,
    };
  }

  async logout(refreshToken: string) {
    await this.prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: { revoked: true },
    });
  }

  private async generateRefreshToken(userId: string): Promise<string> {
    const token = crypto.randomUUID();
    await this.prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });
    return token;
  }
}
