import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AttendanceQuerySchema } from '@personnel/shared';
import type { AttendanceQuery } from '@personnel/shared';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AttendanceService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async clockIn(employeeId: string, location?: string) {
    const employee = await this.prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) throw new NotFoundException('人员不存在');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await this.prisma.attendance.findFirst({
      where: {
        employeeId,
        clockIn: { gte: today },
        clockOut: null,
      },
    });
    if (existing) throw new BadRequestException('今天已经打过上班卡了');

    // Determine if late (after 9:00 AM)
    const now = new Date();
    const nineAM = new Date();
    nineAM.setHours(9, 0, 0, 0);
    const type = now > nineAM ? 'LATE' : 'NORMAL';

    const record = await this.prisma.attendance.create({
      data: {
        employeeId,
        clockIn: now,
        type,
        location,
      },
    });

    this.notifications.broadcast('attendance:clockIn', {
      employeeId,
      employeeName: employee.name,
      clockIn: now.toISOString(),
      type,
    });

    return record;
  }

  async clockOut(employeeId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const record = await this.prisma.attendance.findFirst({
      where: {
        employeeId,
        clockIn: { gte: today },
        clockOut: null,
      },
      orderBy: { clockIn: 'desc' },
    });
    if (!record) throw new BadRequestException('未找到今天的打卡记录，请先打上班卡');

    const now = new Date();
    const updated = await this.prisma.attendance.update({
      where: { id: record.id },
      data: { clockOut: now },
    });

    this.notifications.broadcast('attendance:clockOut', {
      employeeId,
      clockOut: now.toISOString(),
    });

    return updated;
  }

  async getMyTodayStatus(employeeId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const record = await this.prisma.attendance.findFirst({
      where: {
        employeeId,
        clockIn: { gte: today },
      },
      orderBy: { clockIn: 'desc' },
    });

    return {
      clockedIn: !!record,
      clockedOut: !!record?.clockOut,
      record,
    };
  }

  async getPresence(departmentId?: string) {
    const where: any = {};
    if (departmentId) where.departmentId = departmentId;

    const employees = await this.prisma.employee.findMany({
      where,
      select: {
        id: true,
        name: true,
        photoUrl: true,
        employeeCode: true,
        position: true,
        status: true,
        department: { select: { id: true, name: true } },
      },
      orderBy: { employeeCode: 'asc' },
    });

    return employees.map((emp) => ({
      id: emp.id,
      name: emp.name,
      photoUrl: emp.photoUrl,
      employeeCode: emp.employeeCode,
      position: emp.position,
      status: emp.status,
      department: emp.department,
    }));
  }

  async findAll(query: AttendanceQuery) {
    const parsed = AttendanceQuerySchema.parse(query);
    const { page, pageSize, employeeId, departmentId, type, startDate, endDate, sortBy, sortOrder } = parsed;

    const where: any = {};
    if (employeeId) where.employeeId = employeeId;
    if (type) where.type = type;
    if (departmentId) where.employee = { departmentId };
    if (startDate || endDate) {
      where.clockIn = {};
      if (startDate) where.clockIn.gte = new Date(startDate);
      if (endDate) where.clockIn.lte = new Date(endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.attendance.findMany({
        where,
        include: {
          employee: {
            select: { id: true, name: true, employeeCode: true, department: { select: { name: true } } },
          },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.attendance.count({ where }),
    ]);

    return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }
}
