import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeSchema, UpdateEmployeeSchema, EmployeeQuerySchema } from '@personnel/shared';
import type { CreateEmployeeInput, UpdateEmployeeInput, EmployeeQuery } from '@personnel/shared';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: EmployeeQuery) {
    const parsed = EmployeeQuerySchema.parse(query);
    const { page, pageSize, search, departmentId, status, sortBy, sortOrder } = parsed;

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { employeeCode: { contains: search } },
        { position: { contains: search } },
      ];
    }
    if (departmentId) where.departmentId = departmentId;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        include: { department: { select: { id: true, name: true } } },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        department: true,
        user: { select: { id: true, username: true, role: true } },
        documents: true,
      },
    });
    if (!employee) throw new NotFoundException('人员不存在');
    return employee;
  }

  async create(input: CreateEmployeeInput) {
    const parsed = CreateEmployeeSchema.parse(input);
    const existing = await this.prisma.employee.findUnique({
      where: { employeeCode: parsed.employeeCode },
    });
    if (existing) throw new BadRequestException('编号已存在');

    const department = await this.prisma.department.findUnique({
      where: { id: parsed.departmentId },
    });
    if (!department) throw new BadRequestException('班级不存在');

    const dateFields = ['hireDate', 'birthDate', 'partyJoinDate', 'transferInDate'];
    const data: any = { ...parsed };
    for (const f of dateFields) {
      if (data[f]) data[f] = new Date(data[f]);
      else if (data[f] === '') delete data[f];
    }
    data.email = data.email || null;
    data.phone = data.phone || null;
    data.status = data.status || 'ACTIVE';

    return this.prisma.employee.create({
      data,
      include: { department: { select: { id: true, name: true } } },
    });
  }

  async update(id: string, input: UpdateEmployeeInput) {
    await this.findOne(id);
    const parsed = UpdateEmployeeSchema.parse(input);

    const data: any = { ...parsed };
    const dateFields = ['hireDate', 'birthDate', 'partyJoinDate', 'transferInDate'];
    for (const f of dateFields) {
      if (data[f]) data[f] = new Date(data[f]);
      else if (data[f] === '') data[f] = null;
    }
    if (data.email === '') data.email = null;
    if (data.phone === '') data.phone = null;

    return this.prisma.employee.update({
      where: { id },
      data,
      include: { department: { select: { id: true, name: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    // Unlink user, delete related records, then delete employee
    await this.prisma.$transaction([
      this.prisma.user.updateMany({ where: { employeeId: id }, data: { employeeId: null } }),
      this.prisma.attendance.deleteMany({ where: { employeeId: id } }),
      this.prisma.document.deleteMany({ where: { employeeId: id } }),
    ]);
    await this.prisma.employee.delete({ where: { id } });
    return { message: '人员已删除' };
  }

  async updateStatus(id: string, status: string) {
    await this.findOne(id);
    const validStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'TRAINING', 'BUSINESS_TRIP', 'OTHER'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException('无效的状态值');
    }
    return this.prisma.employee.update({
      where: { id },
      data: { status },
    });
  }

  async updatePhoto(id: string, photoUrl: string) {
    return this.prisma.employee.update({
      where: { id },
      data: { photoUrl },
    });
  }
}
