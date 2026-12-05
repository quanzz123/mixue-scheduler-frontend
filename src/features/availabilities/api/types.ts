import type { ShiftPeriod } from '../constants';

export type AvailabilitySlot = {
  workDate: string; // YYYY-MM-DD
  period: ShiftPeriod;
};

export type UserStoreBadge = {
  id: string;
  name: string;
  isPrimary: boolean;
};

export type UserAvailability = {
  user: {
    id: string;
    fullName: string;
    phone: string;
    role: 'PART_TIME';
    maxHoursPerWeek: number;
    isActive: boolean;
    stores: UserStoreBadge[];
  };
  slots: AvailabilitySlot[];
};

export type AvailabilityFilters = {
  startDate: string;
  endDate: string;
  storeId?: string;
  search?: string;
  page?: number;
  limit?: number;
};

export type AvailabilitiesResponse = {
  items: UserAvailability[];
  meta: { total: number; limit: number; offset: number };
};

export type ImportPreviewError = {
  row: number;
  fullName?: string;
  column?: string;
  message: string;
};

export type ImportPreviewResult = {
  validCount: number;
  errorCount: number;
  errors: ImportPreviewError[];
  items: { userId: string; slots: AvailabilitySlot[] }[];
};

export type BulkSyncValues = {
  startDate: string;
  endDate: string;
  items: { userId: string; slots: AvailabilitySlot[] }[];
};
