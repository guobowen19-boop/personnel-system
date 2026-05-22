export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface LoginResponse {
  accessToken: string;
  user: {
    id: string;
    username: string;
    role: string;
    employeeId?: string;
  };
}

export interface UserInfo {
  id: string;
  username: string;
  role: string;
  employeeId?: string;
}
