export const Role = {
  ADMIN: 'ADMIN',
  HR: 'HR',
  MANAGER: 'MANAGER',
  EMPLOYEE: 'EMPLOYEE',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const EmployeeStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
  TRAINING: 'TRAINING',
  BUSINESS_TRIP: 'BUSINESS_TRIP',
  OTHER: 'OTHER',
} as const;
export type EmployeeStatus = (typeof EmployeeStatus)[keyof typeof EmployeeStatus];

export const AttendanceType = {
  NORMAL: 'NORMAL',
  LATE: 'LATE',
  EARLY_LEAVE: 'EARLY_LEAVE',
  OVERTIME: 'OVERTIME',
  ABSENT: 'ABSENT',
} as const;
export type AttendanceType = (typeof AttendanceType)[keyof typeof AttendanceType];

export const PERMISSIONS = {
  MANAGE_USERS: 'manage_users',
  MANAGE_EMPLOYEES: 'manage_employees',
  MANAGE_DEPARTMENTS: 'manage_departments',
  VIEW_AUDIT: 'view_audit',
  EXPORT_DATA: 'export_data',
  MANAGE_ATTENDANCE: 'manage_attendance',
  VIEW_REPORTS: 'view_reports',
} as const;

export const ROLE_PERMISSIONS: Record<Role, readonly string[]> = {
  ADMIN: Object.values(PERMISSIONS),
  HR: [
    PERMISSIONS.MANAGE_EMPLOYEES,
    PERMISSIONS.MANAGE_DEPARTMENTS,
    PERMISSIONS.MANAGE_ATTENDANCE,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_DATA,
  ],
  MANAGER: [
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.MANAGE_ATTENDANCE,
  ],
  EMPLOYEE: [],
} as const;
