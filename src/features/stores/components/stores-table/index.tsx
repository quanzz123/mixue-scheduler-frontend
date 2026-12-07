import { useDeferredValue, useMemo } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useQueryStates } from 'nuqs';
import { DataTable } from '@/components/data-table/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { storesQueryOptions } from '../../api/queries';
import { StoreDetail } from '../store-detail-panel';
import { getColumns } from './columns';
import { StoresToolbar } from '../stores-toolbar';
import { getStoreFilters, storesSearchParams } from './search-params';

export function StoresTable() {
  const { t } = useTranslation();
  const [search] = useQueryStates(storesSearchParams);
  // Query with the deferred params: a new filter keeps the current rows on
  // screen while its query suspends, instead of flashing the Suspense fallback.
  const deferredSearch = useDeferredValue(search);

  const { data } = useSuspenseQuery(storesQueryOptions(getStoreFilters(deferredSearch)));

  const pageCount = Math.ceil(data.meta.total / deferredSearch.perPage);
  const columns = useMemo(() => getColumns(t), [t]);

  const { table } = useDataTable({
    data: data.items,
    columns,
    pageCount,
    shallow: true,
    debounceMs: 500,
    initialState: {
      columnPinning: { start: [], end: ['actions'] }
    }
  });

  return (
    <DataTable
      table={table}
      totalRows={data.meta.total}
      renderRowDetail={(store) => <StoreDetail store={store} />}
    >
      <StoresToolbar table={table} />
    </DataTable>
  );
}

export function StoresTableSkeleton() {
  return (
    <div className='flex flex-1 animate-pulse flex-col gap-4'>
      <div className='h-10 w-full rounded bg-muted' />
      <div className='h-96 w-full rounded-lg bg-muted' />
      <div className='h-10 w-full rounded bg-muted' />
    </div>
  );
}
