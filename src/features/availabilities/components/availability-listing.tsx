import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/use-debounce';
import { bulkSyncMutation } from '../api/mutations';
import { availabilitiesQueryOptions, storeOptionsQueryOptions } from '../api/queries';
import type { ImportPreviewResult, UserAvailability } from '../api/types';
import type { ShiftPeriod } from '../constants';
import {
  addDays,
  formatDayMonth,
  formatWeekLabel,
  getWeekDays,
  getWeekStart,
  toIsoDate
} from '../utils/week';
import { AvailabilityImportDialog } from './availability-import-dialog';
import { AvailabilityMatrixCard } from './availability-matrix-card';
import { AvailabilityPagination } from './availability-pagination';
import { AvailabilityStaffRow, slotKey, type AvailabilityStaff } from './availability-staff-row';
import { AvailabilityToolbar } from './availability-toolbar';

/** Order-independent comparison of two slot lists. */
const sameSlots = (a: string[], b: string[]) =>
  a.length === b.length && a.every((k) => b.includes(k));

/** Maps API rows to row view-models; slots are keyed by day index within the week. */
function toStaff(items: UserAvailability[], weekDates: string[]): AvailabilityStaff[] {
  return items.map(({ user, slots }) => ({
    id: user.id,
    fullName: user.fullName,
    phone: user.phone,
    stores: user.stores,
    slots: slots.flatMap((s) => {
      const dayIndex = weekDates.indexOf(s.workDate);
      return dayIndex === -1 ? [] : [slotKey(dayIndex, s.period)];
    })
  }));
}

/** Unsaved changes: userId → that user's full slot list for the current week. */
type Edits = Record<string, string[]>;

export default function AvailabilityListing() {
  const { t } = useTranslation();
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const [search, setSearch] = useState('');
  const [storeId, setStoreId] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [edits, setEdits] = useState<Edits>({});
  const [importOpen, setImportOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const days = getWeekDays(weekStart);
  const weekDates = days.map(toIsoDate);
  const startDate = weekDates[0];
  const endDate = weekDates[6];

  // Search and branch are applied by the backend; keep the previous rows while a filter loads.
  const { data, isPending, isError, error, refetch } = useQuery({
    ...availabilitiesQueryOptions({
      startDate,
      endDate,
      page,
      limit,
      ...(storeId && { storeId }),
      ...(debouncedSearch.trim() && { search: debouncedSearch.trim() })
    }),
    placeholderData: keepPreviousData
  });
  const { data: stores = [] } = useQuery(storeOptionsQueryOptions());
  const bulkSync = useMutation(bulkSyncMutation);

  const serverStaff = toStaff(data?.items ?? [], weekDates);
  const total = data?.meta.total ?? 0;
  const staff = serverStaff.map((s) => (s.id in edits ? { ...s, slots: edits[s.id] } : s));
  const submittedCount = staff.filter((s) => s.slots.length > 0).length;
  const isDirty = Object.keys(edits).length > 0;

  const changeWeek = (offset: number) => {
    setWeekStart((w) => addDays(w, offset));
    setPage(1);
    setEdits({}); // edits belong to one week
  };

  const handleStoreChange = (nextStoreId: string) => {
    setStoreId(nextStoreId);
    setPage(1);
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearch(nextSearch);
    setPage(1);
  };

  const toggleSlot = (id: string, dayIndex: number, period: ShiftPeriod) => {
    const key = slotKey(dayIndex, period);
    const original = serverStaff.find((s) => s.id === id)?.slots ?? [];
    setEdits((prev) => {
      const current = prev[id] ?? original;
      const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
      const { [id]: _removed, ...rest } = prev;
      // Back to the server state → not an edit any more.
      return sameSlots(next, original) ? rest : { ...rest, [id]: next };
    });
  };

  const applyImport = (imported: ImportPreviewResult['items']) => {
    setEdits((prev) => {
      const next = { ...prev };
      for (const item of imported) {
        const slots = item.slots.flatMap((slot) => {
          const dayIndex = weekDates.indexOf(slot.workDate);
          return dayIndex === -1 ? [] : [slotKey(dayIndex, slot.period)];
        });
        const original = serverStaff.find((s) => s.id === item.userId)?.slots ?? [];
        if (sameSlots(slots, original)) delete next[item.userId];
        else next[item.userId] = slots;
      }
      return next;
    });
  };

  const handleSave = () => {
    const items = Object.entries(edits).map(([userId, keys]) => ({
      userId,
      slots: keys.flatMap((key) => {
        const [dayIndex, period] = key.split(':');
        const workDate = weekDates[Number(dayIndex)];
        return workDate ? [{ workDate, period: period as ShiftPeriod }] : [];
      })
    }));

    bulkSync.mutate(
      { startDate, endDate, items },
      {
        // Runs after the list has been refetched, so the saved rows never flash back.
        onSuccess: () => {
          setEdits({});
          toast.success(t('availabilities.saveSuccess'));
        },
        onError: (err) => toast.error(err.message || t('availabilities.saveError'))
      }
    );
  };

  const toggleSelect = (id: string, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const isFiltering = Boolean(storeId || debouncedSearch.trim());

  return (
    <>
      <AvailabilityMatrixCard
        toolbar={
          <AvailabilityToolbar
            weekLabel={formatWeekLabel(weekStart)}
            stores={stores}
            storeId={storeId}
            onStoreChange={handleStoreChange}
            search={search}
            onSearchChange={handleSearchChange}
            onPrevWeek={() => changeWeek(-7)}
            onNextWeek={() => changeWeek(7)}
            onBulkImport={() => setImportOpen(true)}
            onCopyLastWeek={() => undefined}
            submittedCount={submittedCount}
            totalCount={staff.length}
          />
        }
        dayDates={days.map(formatDayMonth)}
        pagination={
          total > 0 ? (
            <AvailabilityPagination
              page={page}
              limit={limit}
              total={total}
              onPageChange={setPage}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
            />
          ) : null
        }
        isDirty={isDirty}
        isSaving={bulkSync.isPending}
        onDiscard={() => setEdits({})}
        onSave={handleSave}
      >
        {isPending ? (
          <tr>
            <td colSpan={8} className='px-3 py-2'>
              <div className='flex flex-col gap-2'>
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className='h-14 w-full' />
                ))}
              </div>
            </td>
          </tr>
        ) : isError ? (
          <tr>
            <td colSpan={8} aria-label={t('errors.title')} className='px-3 py-6'>
              <div className='flex flex-col items-start gap-3'>
                <p className='text-sm text-destructive'>
                  {error.message || t('availabilities.loadError')}
                </p>
                <Button variant='outline' size='sm' onClick={() => void refetch()}>
                  {t('actions.retry')}
                </Button>
              </div>
            </td>
          </tr>
        ) : staff.length === 0 ? (
          <tr>
            <td colSpan={8} className='py-6 text-center text-sm text-muted-foreground'>
              {isFiltering ? t('availabilities.emptyFiltered') : t('availabilities.empty')}
            </td>
          </tr>
        ) : (
          staff.map((s) => (
            <AvailabilityStaffRow
              key={s.id}
              staff={s}
              dayCount={weekDates.length}
              selected={selectedIds.includes(s.id)}
              onSelectChange={(checked) => toggleSelect(s.id, checked)}
              onToggleSlot={(day, period) => toggleSlot(s.id, day, period)}
            />
          ))
        )}
      </AvailabilityMatrixCard>
      <AvailabilityImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        weekLabel={formatWeekLabel(weekStart)}
        startDate={startDate}
        endDate={endDate}
        storeId={storeId || undefined}
        staffNames={Object.fromEntries(staff.map((s) => [s.id, s.fullName]))}
        onApply={applyImport}
      />
    </>
  );
}
