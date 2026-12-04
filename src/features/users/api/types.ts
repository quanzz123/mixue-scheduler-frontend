import type { Role } from '@/features/auth/api/types';

export type { Role };

export type UserStore = {
  storeId: string;
  storeName: string;
  isPrimary: boolean;
};

/** User as returned by the backend (`GET /users`, `GET /users/:id`). */
export type User = {
  id: string;
  fullName: string;
  phone: string;
  role: Role;
  maxHoursPerWeek?: number | null;
  isActive: boolean;
  stores?: UserStore[];
  createdAt?: string;
  updatedAt?: string;
};

/** Table state mapped to the backend's `limit`/`offset` query. */
export type UserFilters = {
  page?: number;
  limit?: number;
  role?: Role;
  search?: string;
  isActive?: boolean;
};

export type UsersResponse = {
  items: User[];
  meta: { total: number; limit: number; offset: number };
};
