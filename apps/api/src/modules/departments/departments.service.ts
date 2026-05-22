import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDepartmentSchema, UpdateDepartmentSchema } from '@personnel/shared';
import type { CreateDepartmentInput, UpdateDepartmentInput } from '@personnel/shared';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.department.findMany({
      include: {
        children: true,
        _count: { select: { employees: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findTree() {
    const departments = await this.prisma.department.findMany({
      include: {
        children: true,
        _count: { select: { employees: true } },
      },
      orderBy: { name: 'asc' },
    });
    return departments.filter((d) => !d.parentId);
  }

  async findOne(id: string) {
    const department = await this.prisma.department.findUnique({
      where: { id },
      include: {
        children: true,
        parent: true,
        employees: {
          select: { id: true, name: true, position: true, employeeCode: true },
        },
        _count: { select: { employees: true } },
      },
    });
    if (!department) throw new NotFoundException('班级不存在');
    return department;
  }

  async create(input: CreateDepartmentInput) {
    const parsed = CreateDepartmentSchema.parse(input);

    const existing = await this.prisma.department.findUnique({
      where: { name: parsed.name },
    });
    if (existing) throw new BadRequestException('班级名称已存在');

    if (parsed.parentId) {
      const parent = await this.prisma.department.findUnique({
        where: { id: parsed.parentId },
      });
      if (!parent) throw new BadRequestException('父班级不存在');
    }

    return this.prisma.department.create({ data: parsed });
  }

  async update(id: string, input: UpdateDepartmentInput) {
    await this.findOne(id);
    const parsed = UpdateDepartmentSchema.parse(input);
    return this.prisma.department.update({ where: { id }, data: parsed });
  }

  async remove(id: string) {
    const dept = await this.findOne(id);
    if (dept._count.employees > 0) {
      throw new BadRequestException('该班级下还有人员，无法删除');
    }
    if (dept.children.length > 0) {
      throw new BadRequestException('该班级下还有子班级，无法删除');
    }
    await this.prisma.department.delete({ where: { id } });
    return { message: '班级已删除' };
  }
}
