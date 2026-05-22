import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogQuerySchema } from '@personnel/shared';
import type { AuditLogQuery } from '@personnel/shared';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(data: {
    userId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    detail?: any;
    ip?: string;
  }) {
    return this.prisma.auditLog.create({
      data: {
        ...data,
        detail: data.detail ? JSON.stringify(data.detail) : null,
      },
    });
  }

  async findAll(query: AuditLogQuery) {
    const parsed = AuditLogQuerySchema.parse(query);
    const { page, pageSize, userId, action, resource, startDate, endDate, sortOrder } = parsed;

    const where: any = {};
    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (resource) where.resource = resource;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { id: true, username: true } },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: sortOrder },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }
}
