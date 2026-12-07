import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';
import { storeStaffQueryOptions } from '../api/queries';
import {
  INITIAL_STATE,
  StoreStaffToolbar,
  toFilters,
  type ToolbarState
} from './store-staff-toolbar';

/** Staff of a store as a filterable table (filters are applied by the backend). */
export function StoreStaffTab({ storeId }: { storeId: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState<ToolbarState>(INITIAL_STATE);
  const debouncedSearch = useDebounce(state.search, 300);
  const filters = toFilters(state, debouncedSearch);
  const isFiltering = Object.keys(toFilters(state, state.search)).length > 0;

  // Keep the previous rows on screen while a new filter loads, instead of flashing a skeleton.
  const { data, isPending, isError, isPlaceholderData, error, refetch } = useQuery({
    ...storeStaffQueryOptions(storeId, filters),
    placeholderData: keepPreviousData
  });

  const update = <K extends keyof ToolbarState>(key: K, value: ToolbarState[K]) =>
    setState((current) => ({ ...current, [key]: value }));

  return (
    <div className='flex flex-col gap-3'>
      <StoreStaffToolbar
        state={state}
        onChange={update}
        onReset={() => setState(INITIAL_STATE)}
        isFiltering={isFiltering}
      />

      {isPending ? (
        <div className='flex flex-col gap-2'>
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className='h-10 w-full' />
          ))}
        </div>
      ) : isError ? (
        <div className='flex flex-col items-start gap-3'>
          <p className='text-sm text-destructive'>
            {error.message || t('stores.staffTab.loadError')}
          </p>
          <Button variant='outline' size='sm' onClick={() => void refetch()}>
            {t('actions.retry')}
          </Button>
        </div>
      ) : data.items.length === 0 ? (
        <p className='py-6 text-center text-sm text-muted-foreground'>
          {isFiltering ? t('stores.staffTab.emptyFiltered') : t('stores.staffTab.empty')}
        </p>
      ) : (
        <div
          className={cn(
            'rounded-lg border bg-background transition-opacity',
            isPlaceholderData && 'opacity-60'
          )}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('stores.staffTab.columns.fullName')}</TableHead>
                <TableHead>{t('stores.staffTab.columns.phone')}</TableHead>
                <TableHead>{t('stores.staffTab.columns.role')}</TableHead>
                <TableHead>{t('stores.staffTab.columns.maxHours')}</TableHead>
                <TableHead>{t('stores.staffTab.columns.primary')}</TableHead>
                <TableHead>{t('stores.staffTab.columns.status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((member) => (
                <TableRow key={member.userId}>
                  <TableCell className='font-medium'>{member.fullName}</TableCell>
                  <TableCell>{member.phone}</TableCell>
                  <TableCell>
                    <Badge variant='outline'>{t(`roles.${member.role}`)}</Badge>
                  </TableCell>
                  <TableCell>{member.maxHoursPerWeek ?? '—'}</TableCell>
                  <TableCell>
                    {member.isPrimary ? <Badge>{t('stores.staffTab.columns.primary')}</Badge> : '—'}
                  </TableCell>
                  <TableCell>
                    {member.isActive ? (
                      <Badge>{t('stores.staffTab.active')}</Badge>
                    ) : (
                      <Badge variant='secondary'>{t('stores.staffTab.inactive')}</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
