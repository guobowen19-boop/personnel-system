import { z } from 'zod';
import { EmployeeStatus } from '../constants';

export const CreateEmployeeSchema = z.object({
  name: z.string().min(1).max(100),
  employeeCode: z.string().regex(/^[A-Z0-9-]+$/, '编号只能包含大写字母、数字和横线'),
  departmentId: z.string().min(1),
  position: z.string().min(1).max(100),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().regex(/^\+?[0-9-]*$/, '手机号格式不正确').optional().or(z.literal('')),
  hireDate: z.string().datetime(),
  status: z.nativeEnum(EmployeeStatus).optional(),
  fireRank: z.string().max(100).optional().or(z.literal('')),
  skillLevel: z.string().max(100).optional().or(z.literal('')),
  appointedPosition: z.string().max(100).optional().or(z.literal('')),
  appointmentOrderNo: z.string().max(100).optional().or(z.literal('')),
  idCardNo: z.string().max(18).optional().or(z.literal('')),
  firefighterCertNo: z.string().max(100).optional().or(z.literal('')),
  birthDate: z.string().datetime().optional().or(z.literal('')),
  ethnicity: z.string().max(50).optional().or(z.literal('')),
  education: z.string().max(50).optional().or(z.literal('')),
  politicalStatus: z.string().max(50).optional().or(z.literal('')),
  partyJoinDate: z.string().datetime().optional().or(z.literal('')),
  maritalStatus: z.string().max(20).optional().or(z.literal('')),
  transferInDate: z.string().datetime().optional().or(z.literal('')),
  familyInfo: z.string().max(2000).optional().or(z.literal('')),
  enlistLocation: z.string().max(200).optional().or(z.literal('')),
  nativePlace: z.string().max(200).optional().or(z.literal('')),
  householdType: z.string().max(50).optional().or(z.literal('')),
  homeAddress: z.string().max(500).optional().or(z.literal('')),
  contactInfo: z.string().max(200).optional().or(z.literal('')),
  resume: z.string().max(5000).optional().or(z.literal('')),
  serviceYears: z.coerce.number().int().min(0).max(99).optional(),
  professionalYears: z.coerce.number().int().min(0).max(99).optional(),
  collegeYears: z.coerce.number().int().min(0).max(99).optional(),
  unionCardNo: z.string().max(100).optional().or(z.literal('')),
  rewardsPunishments: z.string().max(5000).optional().or(z.literal('')),
  rewardsPunishmentsOrderNo: z.string().max(100).optional().or(z.literal('')),
  driverLicenseInfo: z.string().max(500).optional().or(z.literal('')),
});

export const UpdateEmployeeSchema = CreateEmployeeSchema.partial();

export const EmployeeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  departmentId: z.string().optional(),
  status: z.nativeEnum(EmployeeStatus).optional(),
  sortBy: z.enum(['name', 'employeeCode', 'hireDate', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateEmployeeInput = z.infer<typeof CreateEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof UpdateEmployeeSchema>;
export type EmployeeQuery = z.infer<typeof EmployeeQuerySchema>;
