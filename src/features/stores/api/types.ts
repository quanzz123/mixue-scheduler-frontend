import type { Role } from '@/features/auth/api/types';

export type { Role };

/** Store as returned by the backend (`GET /stores`). */
export type Store = {
  id: string;
  name: string;
  address: string;
  staffPerShift: number;
  staffCount: number;
  createdAt?: string;
  updatedAt?: string;
};

/** Table state mapped to the backend's `limit`/`offset` query. */
export type StoreFilters = {
  page?: number;
  limit?: number;
  search?: string;
};

export type StoresResponse = {
  items: Store[];
  meta: { total: number; limit: number; offset: number };
};

/** A staff member assigned to a store (`GET /stores/:storeId/staff`). */
export type StoreStaff = {
  userId: string;
  fullName: string;
  phone: string;
  role: Role;
  maxHoursPerWeek?: number | null;
  isActive: boolean;
  isPrimary: boolean;
};

export type StoreStaffResponse = {
  items: StoreStaff[];
  meta: { total: number; limit: number; offset: number };
};

/** A user that can be assigned to a store (`GET /users/all`). */
export type AssignableUser = {
  id: string;
  fullName: string;
  phone: string;
  role: Role;
  isActive: boolean;
  /** Every store the user is assigned to (`isPrimary` marks their main store). */
  stores?: { storeId: string; storeName: string; isPrimary: boolean }[];
};

/** Filters of `GET /stores/:storeId/staff`; the backend applies them all together. */
export type StoreStaffFilters = {
  search?: string;
  role?: Role;
  isActive?: boolean;
  isPrimary?: boolean;
};

export type ShiftPeriod = 'MORNING' | 'AFTERNOON' | 'EVENING';

/** Shift requirement configured for a store (`GET /stores/:storeId/shift-requirements`). */
export type StoreShiftRequirement = {
  id: string;
  storeId: string;
  dayOfWeek: number;
  period: ShiftPeriod;
  requiredStaff: number;
};
