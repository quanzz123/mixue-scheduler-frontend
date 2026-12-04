import { queryOptions } from '@tanstack/react-query';
import { getAssignableUsers, getStoreStaff, getStores } from './service';
import type { StoreFilters } from './types';

export const storeKeys = {
  all: ['stores'] as const,
  list: (filters: StoreFilters) => [...storeKeys.all, 'list', filters] as const,
  staff: (storeId: string) => [...storeKeys.all, 'staff', storeId] as const,
  assignableUsers: () => [...storeKeys.all, 'assignable-users'] as const
};

export const storesQueryOptions = (filters: StoreFilters) =>
  queryOptions({
    queryKey: storeKeys.list(filters),
    queryFn: () => getStores({ data: filters })
  });

export const storeStaffQueryOptions = (storeId: string) =>
  queryOptions({
    queryKey: storeKeys.staff(storeId),
    queryFn: () => getStoreStaff({ data: { storeId } })
  });

export const assignableUsersQueryOptions = () =>
  queryOptions({
    queryKey: storeKeys.assignableUsers(),
    queryFn: () => getAssignableUsers()
  });
