import { queryOptions } from '@tanstack/react-query';
import { getAssignableUsers, getStoreShiftRequirements, getStoreStaff, getStores } from './service';
import type { StoreFilters, StoreStaffFilters } from './types';

export const storeKeys = {
  all: ['stores'] as const,
  list: (filters: StoreFilters) => [...storeKeys.all, 'list', filters] as const,
  staff: (storeId: string, filters: StoreStaffFilters = {}) =>
    [...storeKeys.all, 'staff', storeId, filters] as const,
  shiftRequirements: (storeId: string) =>
    [...storeKeys.all, 'shift-requirements', storeId] as const,
  assignableUsers: () => [...storeKeys.all, 'assignable-users'] as const
};

export const storesQueryOptions = (filters: StoreFilters) =>
  queryOptions({
    queryKey: storeKeys.list(filters),
    queryFn: () => getStores({ data: filters })
  });

export const storeStaffQueryOptions = (storeId: string, filters: StoreStaffFilters = {}) =>
  queryOptions({
    queryKey: storeKeys.staff(storeId, filters),
    queryFn: () => getStoreStaff({ data: { storeId, ...filters } })
  });

export const assignableUsersQueryOptions = () =>
  queryOptions({
    queryKey: storeKeys.assignableUsers(),
    queryFn: () => getAssignableUsers()
  });

export const storeShiftRequirementsQueryOptions = (storeId: string) =>
  queryOptions({
    queryKey: storeKeys.shiftRequirements(storeId),
    queryFn: () => getStoreShiftRequirements({ data: storeId })
  });
