import { queryOptions } from '@tanstack/react-query';
import {
  getScheduleStores,
  getSchedules,
  getStoreShiftRequirements,
  getStoreStaffList,
  getSystemStaffList,
  getWeeklyAvailabilities
} from './service';
import type { ScheduleFilters } from './types';

export const scheduleKeys = {
  all: ['schedules'] as const,
  list: (filters: ScheduleFilters) => [...scheduleKeys.all, 'list', filters] as const,
  stores: () => [...scheduleKeys.all, 'stores'] as const,
  shiftRequirements: (storeId: string) =>
    [...scheduleKeys.all, 'shift-requirements', storeId] as const,
  storeStaff: (storeId: string) => [...scheduleKeys.all, 'store-staff', storeId] as const,
  systemStaff: () => [...scheduleKeys.all, 'system-staff'] as const,
  availabilities: (startDate: string, endDate: string) =>
    [...scheduleKeys.all, 'availabilities', startDate, endDate] as const
};

export const schedulesQueryOptions = (filters: ScheduleFilters) =>
  queryOptions({
    queryKey: scheduleKeys.list(filters),
    queryFn: () => getSchedules({ data: filters })
  });

export const scheduleStoresQueryOptions = () =>
  queryOptions({
    queryKey: scheduleKeys.stores(),
    queryFn: () => getScheduleStores(),
    staleTime: 5 * 60 * 1000
  });

export const storeShiftRequirementsQueryOptions = (storeId: string) =>
  queryOptions({
    queryKey: scheduleKeys.shiftRequirements(storeId),
    queryFn: () => getStoreShiftRequirements({ data: storeId }),
    enabled: Boolean(storeId)
  });

export const storeStaffQueryOptions = (storeId: string) =>
  queryOptions({
    queryKey: scheduleKeys.storeStaff(storeId),
    queryFn: () => getStoreStaffList({ data: storeId }),
    enabled: Boolean(storeId)
  });

export const systemStaffQueryOptions = () =>
  queryOptions({
    queryKey: scheduleKeys.systemStaff(),
    queryFn: () => getSystemStaffList(),
    staleTime: 5 * 60 * 1000
  });

export const weeklyAvailabilitiesQueryOptions = (startDate: string, endDate: string) =>
  queryOptions({
    queryKey: scheduleKeys.availabilities(startDate, endDate),
    queryFn: () => getWeeklyAvailabilities({ data: { startDate, endDate } })
  });
