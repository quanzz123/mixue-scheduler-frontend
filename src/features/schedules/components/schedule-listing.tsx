import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import {
  autoGenerateBulkSchedulesMutation,
  autoGenerateSchedulesMutation,
  bulkSyncSchedulesMutation,
  exportAllSchedulesMutation,
  exportStoreSchedulesMutation,
  publishSchedulesMutation
} from '../api/mutations';
import {
  schedulesQueryOptions,
  scheduleStoresQueryOptions,
  storeShiftRequirementsQueryOptions,
  storeStaffQueryOptions,
  systemStaffQueryOptions,
  weeklyAvailabilitiesQueryOptions
} from '../api/queries';
import type { ScheduleShortage, ShiftPeriod } from '../api/types';
import {
  addDays,
  formatDayMonth,
  formatWeekLabel,
  getWeekDays,
  getWeekStart,
  toIsoDate
} from '../utils/week';
import { AutoGenerateStoresDialog } from './auto-generate-stores-dialog';
import { ScheduleCellDialog } from './schedule-cell-dialog';
import {
  SCHEDULE_PERIODS,
  SchedulesMatrix,
  type CellAssignedPerson,
  type WeekDayColumn
} from './schedules-matrix';
import { SchedulesStaffHours } from './schedules-staff-hours';
import { SchedulesToolbar, type ScheduleStatusFilter } from './schedules-toolbar';

const DAY_NAMES = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

function downloadXlsxBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Unsaved draft edits: storeId -> ("YYYY-MM-DD|PERIOD" -> draft userIds). */
type EditsByStore = Record<string, Record<string, string[]>>;

export default function ScheduleListing() {
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>('DRAFT');
  const [editsByStore, setEditsByStore] = useState<EditsByStore>({});
  const [editingCell, setEditingCell] = useState<{
    workDate: string;
    period: ShiftPeriod;
  } | null>(null);
  const [autoMultiOpen, setAutoMultiOpen] = useState(false);
  const [shortages, setShortages] = useState<ScheduleShortage[]>([]);

  const days: WeekDayColumn[] = useMemo(
    () =>
      getWeekDays(weekStart).map((d) => ({
        key: toIsoDate(d),
        dayOfWeek: d.getDay(),
        label: DAY_NAMES[d.getDay()],
        date: formatDayMonth(d)
      })),
    [weekStart]
  );

  const startDate = days[0].key;
  const endDate = days[6].key;

  const storesQuery = useQuery(scheduleStoresQueryOptions());
  const stores = storesQuery.data ?? [];
  const activeStore = stores.find((s) => s.id === selectedStoreId) ?? stores[0];
  const activeStoreId = activeStore?.id ?? '';

  const schedulesQuery = useQuery(schedulesQueryOptions({ startDate, endDate }));
  const requirementsQuery = useQuery(storeShiftRequirementsQueryOptions(activeStoreId));
  const storeStaffQuery = useQuery(storeStaffQueryOptions(activeStoreId));
  const systemStaffQuery = useQuery(systemStaffQueryOptions());
  const availabilitiesQuery = useQuery(weeklyAvailabilitiesQueryOptions(startDate, endDate));

  const syncMutation = useMutation({
    ...bulkSyncSchedulesMutation,
    onError: (err) => toast.error(err.message || 'Không thể lưu lịch nháp.')
  });

  const publishMutation = useMutation({
    ...publishSchedulesMutation,
    onError: (err) => toast.error(err.message || 'Không thể công bố lịch.')
  });

  const autoGenerateMutation = useMutation({
    ...autoGenerateSchedulesMutation,
    onError: (err) => toast.error(err.message || 'Không thể tự động xếp lịch.')
  });

  const autoGenerateBulkMutation = useMutation({
    ...autoGenerateBulkSchedulesMutation,
    onError: (err) => toast.error(err.message || 'Không thể tự động xếp lịch nhiều cửa hàng.')
  });

  const exportAllMutation = useMutation(exportAllSchedulesMutation);
  const exportStoreMutation = useMutation(exportStoreSchedulesMutation);

  const handleExportAll = () => {
    exportAllMutation.mutate(
      { startDate, endDate, status: statusFilter },
      {
        onSuccess: (blob) => downloadXlsxBlob(blob, `lich-lam-viec-${startDate}_${endDate}.xlsx`),
        onError: (err) => toast.error(err.message || 'Không thể xuất file lịch làm việc.')
      }
    );
  };

  const handleExportStore = () => {
    if (!activeStoreId) return;
    exportStoreMutation.mutate(
      { startDate, endDate, storeId: activeStoreId, status: statusFilter },
      {
        onSuccess: (blob) =>
          downloadXlsxBlob(blob, `lich-lam-viec-${activeStore.name}-${startDate}_${endDate}.xlsx`),
        onError: (err) => toast.error(err.message || 'Không thể xuất file lịch cửa hàng.')
      }
    );
  };

  const isMutating =
    syncMutation.isPending ||
    publishMutation.isPending ||
    autoGenerateMutation.isPending ||
    autoGenerateBulkMutation.isPending;
  const hasUnsavedChanges = Object.keys(editsByStore).length > 0;

  // Map lịch từ server: storeId -> ("YYYY-MM-DD|PERIOD" -> { published, draft })
  const serverScheduleMap = useMemo(() => {
    const map: Record<
      string,
      Record<string, { published: CellAssignedPerson[]; draft: CellAssignedPerson[] }>
    > = {};
    for (const item of schedulesQuery.data?.items ?? []) {
      const storeMap = (map[item.storeId] ??= {});
      const key = `${item.workDate}|${item.period}`;
      const bucket = (storeMap[key] ??= { published: [], draft: [] });
      const person: CellAssignedPerson = {
        userId: item.userId,
        fullName: item.user.fullName,
        status: item.status
      };
      if (item.status === 'PUBLISHED') {
        bucket.published.push(person);
      } else {
        bucket.draft.push(person);
      }
    }
    return map;
  }, [schedulesQuery.data]);

  const systemStaffById = useMemo(
    () => new Map((systemStaffQuery.data ?? []).map((u) => [u.id, u])),
    [systemStaffQuery.data]
  );

  const storeStaffById = useMemo(
    () => new Map((storeStaffQuery.data ?? []).map((u) => [u.userId, u])),
    [storeStaffQuery.data]
  );

  const requirementMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const req of requirementsQuery.data ?? []) {
      map[`${req.dayOfWeek}|${req.period}`] = req.requiredStaff;
    }
    return map;
  }, [requirementsQuery.data]);

  const totalPositionsActiveStore = useMemo(() => {
    const fallback = activeStore?.staffPerShift ?? 2;
    let total = 0;
    for (const day of days) {
      for (const period of SCHEDULE_PERIODS) {
        total += requirementMap[`${day.dayOfWeek}|${period.key}`] ?? fallback;
      }
    }
    return total;
  }, [days, requirementMap, activeStore?.staffPerShift]);

  // Helper lấy danh sách draft userIds hiện tại của 1 ô (ưu tiên editsByStore nếu đã sửa)
  const getDraftUserIds = (storeId: string, slotKey: string) => {
    const editedStore = editsByStore[storeId];
    if (editedStore) {
      return editedStore[slotKey] ?? [];
    }
    return (serverScheduleMap[storeId]?.[slotKey]?.draft ?? []).map((p) => p.userId);
  };

  // Dữ liệu hiển thị lên ma trận của cửa hàng đang chọn
  const activeCellPeople = useMemo(() => {
    if (!activeStoreId) return {};
    const result: Record<string, CellAssignedPerson[]> = {};

    for (const day of days) {
      for (const period of SCHEDULE_PERIODS) {
        const key = `${day.key}|${period.key}`;
        const published = serverScheduleMap[activeStoreId]?.[key]?.published ?? [];
        const draftIds = getDraftUserIds(activeStoreId, key);

        const draftPeople: CellAssignedPerson[] = draftIds.map((uid) => ({
          userId: uid,
          fullName:
            storeStaffById.get(uid)?.fullName ?? systemStaffById.get(uid)?.fullName ?? 'Nhân viên',
          status: 'DRAFT'
        }));

        result[key] = statusFilter === 'PUBLISHED' ? published : draftPeople;
      }
    }
    return result;
  }, [
    activeStoreId,
    days,
    serverScheduleMap,
    editsByStore,
    storeStaffById,
    systemStaffById,
    statusFilter
  ]);

  // Tính tổng số ca toàn hệ thống (tính cả các thay đổi chưa lưu)
  const systemShiftCounts = useMemo(() => {
    const counts = new Map<string, number>();

    for (const store of stores) {
      for (const day of days) {
        for (const period of SCHEDULE_PERIODS) {
          const key = `${day.key}|${period.key}`;
          const published = serverScheduleMap[store.id]?.[key]?.published ?? [];
          for (const p of published) {
            counts.set(p.userId, (counts.get(p.userId) ?? 0) + 1);
          }
          for (const uid of getDraftUserIds(store.id, key)) {
            counts.set(uid, (counts.get(uid) ?? 0) + 1);
          }
        }
      }
    }

    return (systemStaffQuery.data ?? []).map((u) => {
      const primaryStore = u.stores?.find((s) => s.isPrimary) ?? u.stores?.[0];
      return {
        userId: u.id,
        fullName: u.fullName,
        primaryStoreName: primaryStore?.storeName,
        shiftCount: counts.get(u.id) ?? 0
      };
    });
  }, [stores, days, serverScheduleMap, editsByStore, systemStaffQuery.data]);

  // Seed toàn bộ ô draft hiện tại của storeId trước khi chỉnh 1 ô
  const ensureStoreDraftSeeded = (storeId: string): Record<string, string[]> => {
    if (editsByStore[storeId]) {
      return { ...editsByStore[storeId] };
    }
    const seeded: Record<string, string[]> = {};
    for (const [key, bucket] of Object.entries(serverScheduleMap[storeId] ?? {})) {
      if (bucket.draft.length > 0) {
        seeded[key] = bucket.draft.map((d) => d.userId);
      }
    }
    return seeded;
  };

  const toggleDraftUser = (workDate: string, period: ShiftPeriod, userId: string) => {
    if (!activeStoreId) return;
    const key = `${workDate}|${period}`;
    setEditsByStore((prev) => {
      const storeDrafts = prev[activeStoreId]
        ? { ...prev[activeStoreId] }
        : ensureStoreDraftSeeded(activeStoreId);
      const current = storeDrafts[key] ?? [];
      const next = current.includes(userId)
        ? current.filter((id) => id !== userId)
        : [...current, userId];

      if (next.length === 0) {
        delete storeDrafts[key];
      } else {
        storeDrafts[key] = next;
      }

      return { ...prev, [activeStoreId]: storeDrafts };
    });
  };

  const removeDraftUser = (workDate: string, period: ShiftPeriod, userId: string) => {
    if (!activeStoreId) return;
    const key = `${workDate}|${period}`;
    setEditsByStore((prev) => {
      const storeDrafts = prev[activeStoreId]
        ? { ...prev[activeStoreId] }
        : ensureStoreDraftSeeded(activeStoreId);
      const current = storeDrafts[key] ?? [];
      const next = current.filter((id) => id !== userId);
      if (next.length === 0) {
        delete storeDrafts[key];
      } else {
        storeDrafts[key] = next;
      }
      return { ...prev, [activeStoreId]: storeDrafts };
    });
  };

  const handleClearActiveStore = () => {
    if (!activeStoreId) return;
    setEditsByStore((prev) => ({
      ...prev,
      [activeStoreId]: {}
    }));
  };

  const saveDraftEdits = async () => {
    const editedEntries = Object.entries(editsByStore);
    if (editedEntries.length === 0) return;

    await syncMutation.mutateAsync({
      startDate,
      endDate,
      forceOverride: true,
      stores: editedEntries.map(([storeId, slotsMap]) => ({
        storeId,
        items: Object.entries(slotsMap).map(([slotKey, userIds]) => {
          const [workDate, period] = slotKey.split('|') as [string, ShiftPeriod];
          return { workDate, period, userIds };
        })
      }))
    });

    setEditsByStore({});
  };

  const handleSaveDraft = async () => {
    await saveDraftEdits();
    toast.success('Đã lưu lịch nháp thành công');
  };

  const handlePublish = async () => {
    if (hasUnsavedChanges) {
      await saveDraftEdits();
    }
    const res = await publishMutation.mutateAsync({ startDate, endDate });
    toast.success(`Đã công bố ${res.publishedCount} ca làm việc`);
  };

  const handleAutoGenerate = async () => {
    if (!activeStoreId) return;
    const res = await autoGenerateMutation.mutateAsync({
      storeId: activeStoreId,
      startDate,
      endDate
    });

    // Đưa kết quả gợi ý (DRAFT) vào state chỉnh sửa local để user xem trước, chưa ghi DB
    const suggestedDrafts: Record<string, string[]> = {};
    for (const item of res.items) {
      if (item.status !== 'DRAFT') continue;
      const key = `${item.workDate}|${item.period}`;
      const list = suggestedDrafts[key] ?? [];
      list.push(item.userId);
      suggestedDrafts[key] = list;
    }

    setEditsByStore((prev) => ({
      ...prev,
      [activeStoreId]: suggestedDrafts
    }));
    setShortages(res.shortages);

    if (res.shortages.length === 0) {
      toast.success(
        `Đã tạo gợi ý đủ nhân sự cho ${activeStore?.name ?? 'cửa hàng'}. Bấm Lưu nháp hoặc Công bố để lưu.`
      );
    } else {
      toast.warning(
        `Đã tạo gợi ý, còn ${res.shortages.length} ca chưa đủ người. Bấm Lưu nháp hoặc Công bố để lưu.`
      );
    }
  };

  const handleAutoGenerateBulk = async (storeIds: string[]) => {
    const res = await autoGenerateBulkMutation.mutateAsync({
      storeIds,
      startDate,
      endDate
    });

    const draftsByStore: EditsByStore = {};
    for (const sid of storeIds) {
      draftsByStore[sid] = {};
    }

    for (const item of res.items) {
      if (item.status !== 'DRAFT') continue;
      const storeDrafts = (draftsByStore[item.storeId] ??= {});
      const key = `${item.workDate}|${item.period}`;
      const list = storeDrafts[key] ?? [];
      list.push(item.userId);
      storeDrafts[key] = list;
    }

    setEditsByStore((prev) => ({
      ...prev,
      ...draftsByStore
    }));
    setShortages(res.shortages);
    setAutoMultiOpen(false);

    if (res.shortages.length === 0) {
      toast.success(
        `Đã tạo gợi ý đủ nhân sự cho ${storeIds.length} cửa hàng. Bấm Lưu nháp hoặc Công bố để lưu.`
      );
    } else {
      toast.warning(
        `Đã tạo gợi ý cho ${storeIds.length} cửa hàng, còn ${res.shortages.length} ca chưa đủ người.`
      );
    }
  };

  const changeWeek = (delta: number) => {
    setWeekStart((w) => addDays(w, delta));
    setEditsByStore({});
    setShortages([]);
    setEditingCell(null);
  };

  // Dữ liệu cho Dialog khi bấm vào 1 ô ca
  const editingKey = editingCell ? `${editingCell.workDate}|${editingCell.period}` : '';
  const editingDay = days.find((d) => d.key === editingCell?.workDate);
  const editingPeriod = SCHEDULE_PERIODS.find((p) => p.key === editingCell?.period);

  const editingAvailableUserIds = useMemo(() => {
    if (!editingCell) return new Set<string>();
    const set = new Set<string>();
    for (const item of availabilitiesQuery.data ?? []) {
      const matched = item.slots.some(
        (s) => s.workDate === editingCell.workDate && s.period === editingCell.period
      );
      if (matched) set.add(item.user.id);
    }
    return set;
  }, [editingCell, availabilitiesQuery.data]);

  const editingConflictStoreByUser = useMemo(() => {
    const map = new Map<string, string>();
    if (!editingCell) return map;

    for (const store of stores) {
      if (store.id === activeStoreId) continue;
      const published = serverScheduleMap[store.id]?.[editingKey]?.published ?? [];
      for (const p of published) {
        map.set(p.userId, store.name);
      }
      for (const uid of getDraftUserIds(store.id, editingKey)) {
        map.set(uid, store.name);
      }
    }
    return map;
  }, [editingCell, editingKey, stores, activeStoreId, serverScheduleMap, editsByStore]);

  if (storesQuery.isPending) {
    return (
      <div className='flex flex-col gap-3'>
        <Skeleton className='h-12 w-full' />
        <Skeleton className='h-96 w-full' />
      </div>
    );
  }

  return (
    <div className='flex flex-col gap-4'>
      <SchedulesToolbar
        weekLabel={formatWeekLabel(weekStart)}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onPrevWeek={() => changeWeek(-7)}
        onNextWeek={() => changeWeek(7)}
        onAutoFillStore={handleAutoGenerate}
        onOpenAutoFillMulti={() => setAutoMultiOpen(true)}
        onClearStore={handleClearActiveStore}
        onExportStore={handleExportStore}
        onExportAll={handleExportAll}
        disabled={isMutating || !activeStoreId}
        isAutoGenerating={autoGenerateMutation.isPending}
        isExportingStore={exportStoreMutation.isPending}
        isExporting={exportAllMutation.isPending}
      />

      {shortages.length > 0 ? (
        <div className='flex flex-col gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs'>
          <div className='flex items-center justify-between gap-2'>
            <div className='flex items-center gap-1.5 font-semibold text-amber-500'>
              <Icons.warning className='h-4 w-4' />
              <span>Cảnh báo: còn {shortages.length} ca thiếu nhân sự sau khi xếp tự động</span>
            </div>
            <button
              type='button'
              onClick={() => setShortages([])}
              className='text-muted-foreground hover:text-foreground'
            >
              <Icons.close className='h-3.5 w-3.5' />
            </button>
          </div>
          <div className='flex flex-wrap gap-1.5'>
            {shortages.map((s) => {
              const pLabel = SCHEDULE_PERIODS.find((p) => p.key === s.period)?.label ?? s.period;
              return (
                <Badge
                  key={`${s.storeId}|${s.workDate}|${s.period}`}
                  variant='outline'
                  className='border-amber-500/40 bg-background/80 text-amber-500'
                >
                  {s.storeName} · {s.workDate} · {pLabel} (thiếu {s.missingCount})
                </Badge>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Thanh chọn cửa hàng + tiến độ phủ vị trí */}
      <div className='grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center'>
        {stores.map((store) => {
          let filled = 0;
          for (const day of days) {
            for (const period of SCHEDULE_PERIODS) {
              const key = `${day.key}|${period.key}`;
              const pubCount = serverScheduleMap[store.id]?.[key]?.published.length ?? 0;
              const draftCount = getDraftUserIds(store.id, key).length;
              filled += pubCount + draftCount;
            }
          }
          const denominator =
            store.id === activeStoreId
              ? totalPositionsActiveStore
              : days.length * 3 * store.staffPerShift;
          const pct = denominator > 0 ? Math.min(100, Math.round((filled / denominator) * 100)) : 0;
          const isSelected = store.id === activeStoreId;
          const isDirty = Boolean(editsByStore[store.id]);

          return (
            <button
              key={store.id}
              type='button'
              onClick={() => setSelectedStoreId(store.id)}
              className={cn(
                'flex min-w-[190px] flex-col gap-1.5 rounded-lg border bg-card px-3.5 py-2.5 text-left transition-colors hover:bg-muted/40',
                isSelected && 'border-primary ring-1 ring-primary'
              )}
            >
              <div className='flex items-center justify-between gap-2'>
                <span className='text-sm font-semibold text-foreground'>{store.name}</span>
                {isDirty ? <span className='h-2 w-2 rounded-full bg-amber-500' /> : null}
              </div>
              <span className='text-xs text-muted-foreground'>
                Đã phủ {filled}/{denominator} vị trí
              </span>
              <div className='h-1 w-full overflow-hidden rounded-full bg-muted'>
                <div
                  className='h-full rounded-full bg-emerald-500 transition-all'
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Bố cục 2 cột: Ma trận bên trái (minmax(0,1fr) để scroll ngang bên trong) + Tổng số ca bên phải */}
      <div className='grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_270px]'>
        <div className='min-w-0'>
          {schedulesQuery.isPending ? (
            <Skeleton className='h-[420px] w-full' />
          ) : (
            <SchedulesMatrix
              days={days}
              requirements={requirementMap}
              defaultStaffPerShift={activeStore?.staffPerShift ?? 2}
              cellPeople={activeCellPeople}
              onCellClick={(workDate, period) => setEditingCell({ workDate, period })}
              onRemoveDraftStaff={removeDraftUser}
            />
          )}
        </div>

        <div className='flex min-w-0 flex-col gap-3 xl:sticky xl:top-4'>
          <SchedulesStaffHours items={systemShiftCounts} />

          <div className='flex flex-wrap items-center justify-end gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setEditsByStore({})}
              disabled={!hasUnsavedChanges || isMutating}
            >
              Hủy thay đổi
            </Button>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={handleSaveDraft}
              disabled={!hasUnsavedChanges || isMutating}
            >
              {syncMutation.isPending ? <Spinner className='mr-1.5 h-3.5 w-3.5' /> : null}
              Lưu nháp
            </Button>
            <Button type='button' size='sm' onClick={handlePublish} disabled={isMutating}>
              {publishMutation.isPending ? <Spinner className='mr-1.5 h-3.5 w-3.5' /> : null}
              CÔNG BỐ LỊCH
            </Button>
          </div>
        </div>
      </div>

      <ScheduleCellDialog
        open={editingCell !== null}
        onOpenChange={(open) => {
          if (!open) setEditingCell(null);
        }}
        storeLabel={activeStore?.name ?? ''}
        dayLabel={editingDay?.label ?? ''}
        dateLabel={editingDay?.date ?? ''}
        periodLabel={editingPeriod?.label ?? ''}
        requiredStaff={
          editingDay && editingCell
            ? (requirementMap[`${editingDay.dayOfWeek}|${editingCell.period}`] ??
              activeStore?.staffPerShift ??
              2)
            : 2
        }
        selectedDraftIds={
          activeStoreId && editingKey ? getDraftUserIds(activeStoreId, editingKey) : []
        }
        publishedUserIds={
          new Set(
            (activeStoreId && editingKey
              ? (serverScheduleMap[activeStoreId]?.[editingKey]?.published ?? [])
              : []
            ).map((p) => p.userId)
          )
        }
        staffList={storeStaffQuery.data ?? []}
        isLoadingStaff={storeStaffQuery.isPending}
        availableUserIds={editingAvailableUserIds}
        conflictStoreByUser={editingConflictStoreByUser}
        onToggleUser={(userId) => {
          if (editingCell) {
            toggleDraftUser(editingCell.workDate, editingCell.period, userId);
          }
        }}
      />
      <AutoGenerateStoresDialog
        open={autoMultiOpen}
        onOpenChange={setAutoMultiOpen}
        stores={stores}
        weekLabel={formatWeekLabel(weekStart)}
        isPending={autoGenerateBulkMutation.isPending}
        onConfirm={handleAutoGenerateBulk}
      />
    </div>
  );
}
