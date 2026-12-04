import { createLoader, type inferParserType } from 'nuqs';
import { getDataTableQuery, getDataTableSearchParams } from '@/lib/data-table-parsers';
import type { DataTableColumnConfigs } from '@/lib/data-table-types';
import { toURLSearchParams } from '@/lib/search-params';
import type { StoreFilters } from '../../api/types';

/** Filterable columns, shared by the column defs, the URL parsers and the API query. */
export const storesColumnConfigs = {
  name: { variant: 'text' }
} as const satisfies DataTableColumnConfigs;

/** nuqs parsers for the stores table URL state (page, perPage, sort, filters). */
export const storesSearchParams = getDataTableSearchParams({ columnConfigs: storesColumnConfigs });

const loadStoresSearchParams = createLoader(storesSearchParams);

/** Maps the parsed URL state to the stores API filters (text search only). */
export function getStoreFilters(search: inferParserType<typeof storesSearchParams>): StoreFilters {
  const { page, perPage, filters } = getDataTableQuery(search, storesColumnConfigs);
  const name = filters.find((filter) => filter.id === 'name' && filter.operator === 'iLike')?.value;

  return {
    page,
    limit: perPage,
    ...(typeof name === 'string' && name && { search: name })
  };
}

/** Same as getStoreFilters, from a route loader's search object. */
export function getStoreFiltersFromSearch(search: Record<string, unknown>) {
  return getStoreFilters(loadStoresSearchParams(toURLSearchParams(search)));
}
