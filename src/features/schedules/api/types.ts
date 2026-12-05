export type ShiftPeriod = 'MORNING' | 'AFTERNOON' | 'EVENING';
export type ScheduleStatus = 'DRAFT' | 'PUBLISHED';
export type Role = 'ADMIN' | 'SHIFT_LEADER' | 'PART_TIME';

export type ScheduleItem = {
  id: string;
  storeId: string;
  userId: string;
  workDate: string; // YYYY-MM-DD
  period: ShiftPeriod;
  status: ScheduleStatus;
  user: {
    id: string;
    fullName: string;
    phone: string;
    role: Role;
    maxHoursPerWeek: number;
  };
  store: {
    id: string;
    name: string;
  };
};

export type StaffHoursSummary = {
  userId: string;
  fullName: string;
  role: Role;
  assignedShifts: number;
  assignedHours: number;
  maxHoursPerWeek: number;
  isOvertime: boolean;
};

export type WeeklySchedulesResponse = {
  items: ScheduleItem[];
  staffHours: StaffHoursSummary[];
};

export type ScheduleFilters = {
  startDate: string;
  endDate: string;
  storeId?: string;
  status?: ScheduleStatus;
};

export type SyncSchedulesValues = {
  startDate: string;
  endDate: string;
  forceOverride?: boolean;
  stores: Array<{
    storeId: string;
    items: Array<{
      workDate: string;
      period: ShiftPeriod;
      userIds: string[];
    }>;
  }>;
};

export type PublishSchedulesValues = {
  startDate: string;
  endDate: string;
  storeId?: string;
};

export type PublishSchedulesResponse = {
  publishedCount: number;
};

export type AutoGenerateSchedulesValues = {
  storeId: string;
  startDate: string;
  endDate: string;
};

export type AutoGenerateBulkSchedulesValues = {
  storeIds?: string[];
  startDate: string;
  endDate: string;
};

export type ScheduleShortage = {
  storeId: string;
  storeName: string;
  workDate: string;
  period: ShiftPeriod;
  requiredStaff: number;
  assignedCount: number;
  missingCount: number;
  reason?: string;
};

export type AutoGenerateSchedulesResponse = {
  items: ScheduleItem[];
  shortages: ScheduleShortage[];
};

export type StoreOption = {
  id: string;
  name: string;
  staffPerShift: number;
};

export type StoreShiftRequirement = {
  id: string;
  storeId: string;
  dayOfWeek: number;
  period: ShiftPeriod;
  requiredStaff: number;
};

export type StoreStaffMember = {
  userId: string;
  fullName: string;
  phone: string;
  role: Role;
  maxHoursPerWeek?: number | null;
  isActive: boolean;
  isPrimary: boolean;
};

export type SystemStaffUser = {
  id: string;
  fullName: string;
  phone: string;
  role: Role;
  isActive: boolean;
  stores?: Array<{ storeId: string; storeName: string; isPrimary: boolean }>;
};

export type UserAvailability = {
  user: { id: string };
  slots: Array<{ workDate: string; period: ShiftPeriod }>;
};
