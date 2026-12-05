import { queryOptions } from '@tanstack/react-query';
import { getAvailabilities, getStoreOptions } from './service';
import type { AvailabilityFilters } from './types';

export const availabilityKeys = {
  all: ['availabilities'] as const,
  stores: () => [...availabilityKeys.all, 'stores'] as const,
  list: (filters: AvailabilityFilters) => [...availabilityKeys.all, 'list', filters] as const
};

export const availabilitiesQueryOptions = (filters: AvailabilityFilters) =>
  queryOptions({
    queryKey: availabilityKeys.list(filters),
    queryFn: () => getAvailabilities({ data: filters })
  });

export const storeOptionsQueryOptions = () =>
  queryOptions({
    queryKey: availabilityKeys.stores(),
    queryFn: () => getStoreOptions(),
    staleTime: 5 * 60 * 1000
  });
