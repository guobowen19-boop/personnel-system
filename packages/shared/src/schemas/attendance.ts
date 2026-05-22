import { z } from 'zod';
import { AttendanceType } from '../constants';

export const ClockInSchema = z.object({
  timestamp: z.string().datetime().optional(),
  location: z.string().optional(),
});

export const ClockOutSchema = z.object({
  timestamp: z.string().datetime().optional(),
});

export const AttendanceQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  employeeId: z.string().optional(),
  departmentId: z.string().optional(),
  type: z.nativeEnum(AttendanceType).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortBy: z.enum(['clockIn', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type AttendanceQuery = z.infer<typeof AttendanceQuerySchema>;
