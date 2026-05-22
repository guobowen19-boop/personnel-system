import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(input: { username: string; password: string; role: string; name?: string }) {
    const { username, password, role, name } = input;
    if (!username || !password) throw new BadRequestException('用户名和密码不能为空');
    if (password.length < 6) throw new BadRequestException('密码至少6位');

    const validRoles = ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'];
    const resolvedRole = role && validRoles.includes(role) ? role : 'EMPLOYEE';

    const existing = await this.prisma.user.findUnique({ where: { username } });
    if (existing) throw new ConflictException('用户名已存在');

    const passwordHash = await bcrypt.hash(password, 10);

    return this.prisma.user.create({
      data: { username, passwordHash, role: resolvedRole },
      select: { id: true, username: true, role: true, createdAt: true },
    });
  }

  async findAll(page = 1, pageSize = 20) {
    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        select: {
          id: true,
          username: true,
          role: true,
          employeeId: true,
          employee: { select: { name: true } },
          createdAt: true,
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        role: true,
        employeeId: true,
        employee: true,
        createdAt: true,
      },
    });
    if (!user) throw new NotFoundException('用户不存在');
    return user;
  }

  async updateRole(id: string, role: string) {
    const validRoles = ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'];
    if (!validRoles.includes(role)) throw new BadRequestException('无效的角色');

    return this.prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, username: true, role: true },
    });
  }

  async linkEmployee(id: string, employeeId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('用户不存在');

    const employee = await this.prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) throw new NotFoundException('人员不存在');

    const existing = await this.prisma.user.findUnique({ where: { employeeId } });
    if (existing && existing.id !== id) throw new BadRequestException('该人员已关联其他用户');

    return this.prisma.user.update({
      where: { id },
      data: { employeeId },
      select: { id: true, username: true, role: true, employeeId: true },
    });
  }

  async resetPassword(id: string, newPassword: string) {
    if (newPassword.length < 6) throw new BadRequestException('密码至少6位');
    const passwordHash = await bcrypt.hash(newPassword, 10);
    return this.prisma.user.update({
      where: { id },
      data: { passwordHash },
      select: { id: true, username: true },
    });
  }
}
