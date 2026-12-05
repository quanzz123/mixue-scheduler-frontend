import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { syncStoreShiftRequirementsMutation } from '../api/mutations';
import { storeShiftRequirementsQueryOptions } from '../api/queries';
import type { ShiftPeriod, Store } from '../api/types';

const DAYS_OF_WEEK: Array<{ dayOfWeek: number; label: string }> = [
  { dayOfWeek: 1, label: 'Thứ 2' },
  { dayOfWeek: 2, label: 'Thứ 3' },
  { dayOfWeek: 3, label: 'Thứ 4' },
  { dayOfWeek: 4, label: 'Thứ 5' },
  { dayOfWeek: 5, label: 'Thứ 6' },
  { dayOfWeek: 6, label: 'Thứ 7' },
  { dayOfWeek: 0, label: 'Chủ nhật' }
];

const SHIFT_PERIODS: Array<{ period: ShiftPeriod; label: string; timeRange: string }> = [
  { period: 'MORNING', label: 'Ca Sáng', timeRange: '08:00 - 12:00' },
  { period: 'AFTERNOON', label: 'Ca Chiều', timeRange: '13:00 - 17:00' },
  { period: 'EVENING', label: 'Ca Tối', timeRange: '18:00 - 22:00' }
];

function slotKey(dayOfWeek: number, period: ShiftPeriod) {
  return `${dayOfWeek}|${period}`;
}

/** Weekly matrix of required staff per shift for a store (falls back to `store.staffPerShift`). */
export function StoreShiftRequirementsTab({ store }: { store: Store }) {
  const { data, isPending, isError, error, refetch } = useQuery(
    storeShiftRequirementsQueryOptions(store.id)
  );
  const [isEditing, setIsEditing] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const syncMutation = useMutation({
    ...syncStoreShiftRequirementsMutation,
    onSuccess: (...args) => {
      syncStoreShiftRequirementsMutation.onSuccess?.(...args);
      toast.success('Đã cập nhật định mức ca làm việc');
      setIsEditing(false);
    },
    onError: (err) => {
      toast.error(err.message || 'Không thể lưu định mức ca làm việc.');
    }
  });

  if (isPending) {
    return (
      <div className='flex flex-col gap-2'>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className='h-12 w-full' />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className='flex flex-col items-start gap-3'>
        <p className='text-sm text-destructive'>
          {error.message || 'Không thể tải định mức ca làm việc.'}
        </p>
        <Button size='sm' variant='outline' onClick={() => refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  const requirementMap = new Map(
    (data ?? []).map((item) => [slotKey(item.dayOfWeek, item.period), item.requiredStaff])
  );

  const startEditing = () => {
    const initial: Record<string, string> = {};
    for (const shift of SHIFT_PERIODS) {
      for (const day of DAYS_OF_WEEK) {
        const key = slotKey(day.dayOfWeek, shift.period);
        const val = requirementMap.get(key);
        initial[key] = val !== undefined ? String(val) : '';
      }
    }
    setDrafts(initial);
    setIsEditing(true);
  };

  const resetAllToDefault = () => {
    const empty: Record<string, string> = {};
    for (const shift of SHIFT_PERIODS) {
      for (const day of DAYS_OF_WEEK) {
        empty[slotKey(day.dayOfWeek, shift.period)] = '';
      }
    }
    setDrafts(empty);
  };

  const handleSave = () => {
    const items: Array<{ dayOfWeek: number; period: ShiftPeriod; requiredStaff: number }> = [];

    for (const shift of SHIFT_PERIODS) {
      for (const day of DAYS_OF_WEEK) {
        const key = slotKey(day.dayOfWeek, shift.period);
        const raw = (drafts[key] ?? '').trim();
        if (!raw) continue;

        const num = Number(raw);
        if (!Number.isInteger(num) || num < 1 || num > 20) {
          toast.error(`${shift.label} (${day.label}): số nhân sự phải từ 1 đến 20.`);
          return;
        }
        items.push({ dayOfWeek: day.dayOfWeek, period: shift.period, requiredStaff: num });
      }
    }

    syncMutation.mutate({ storeId: store.id, items });
  };

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground'>
        <div className='flex flex-wrap items-center gap-3'>
          <span>
            Mặc định của cửa hàng: <strong className='text-foreground'>{store.staffPerShift}</strong>{' '}
            nhân sự / ca
          </span>
          {isEditing ? (
            <span className='text-muted-foreground'>
              (Để trống ô để dùng mặc định, nhập 1–20 để đặt số riêng)
            </span>
          ) : (
            <>
              <span className='flex items-center gap-1.5'>
                <Badge variant='default' className='h-5 px-1.5 text-[11px]'>
                  Số riêng
                </Badge>
                <span>Đã cấu hình riêng</span>
              </span>
              <span className='flex items-center gap-1.5'>
                <Badge variant='outline' className='h-5 px-1.5 text-[11px] text-muted-foreground'>
                  Mặc định
                </Badge>
                <span>Theo mặc định quán</span>
              </span>
            </>
          )}
        </div>

        <div className='flex items-center gap-2'>
          {isEditing ? (
            <>
              <Button
                type='button'
                size='sm'
                variant='ghost'
                onClick={resetAllToDefault}
                disabled={syncMutation.isPending}
              >
                Về mặc định
              </Button>
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setIsEditing(false)}
                disabled={syncMutation.isPending}
              >
                Hủy
              </Button>
              <Button
                type='button'
                size='sm'
                onClick={handleSave}
                disabled={syncMutation.isPending}
              >
                {syncMutation.isPending ? <Spinner className='mr-1.5 h-3.5 w-3.5' /> : null}
                Lưu thay đổi
              </Button>
            </>
          ) : (
            <Button type='button' size='sm' variant='outline' onClick={startEditing}>
              <Icons.edit className='mr-1.5 h-3.5 w-3.5' />
              Chỉnh sửa
            </Button>
          )}
        </div>
      </div>

      <div className='overflow-x-auto rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='min-w-[150px]'>Ca làm việc</TableHead>
              {DAYS_OF_WEEK.map((day) => (
                <TableHead key={day.dayOfWeek} className='min-w-[96px] text-center'>
                  {day.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {SHIFT_PERIODS.map((shift) => (
              <TableRow key={shift.period}>
                <TableCell>
                  <div className='flex flex-col'>
                    <span className='font-medium'>{shift.label}</span>
                    <span className='text-xs text-muted-foreground'>{shift.timeRange}</span>
                  </div>
                </TableCell>
                {DAYS_OF_WEEK.map((day) => {
                  const key = slotKey(day.dayOfWeek, shift.period);
                  const customCount = requirementMap.get(key);
                  const isCustom = customCount !== undefined;
                  const count = customCount ?? store.staffPerShift;

                  return (
                    <TableCell key={day.dayOfWeek} className='text-center'>
                      {isEditing ? (
                        <Input
                          type='number'
                          min={1}
                          max={20}
                          inputMode='numeric'
                          placeholder={String(store.staffPerShift)}
                          value={drafts[key] ?? ''}
                          onChange={(e) =>
                            setDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                          disabled={syncMutation.isPending}
                          className='mx-auto h-8 w-16 text-center text-sm'
                        />
                      ) : (
                        <Badge
                          variant={isCustom ? 'default' : 'outline'}
                          className={isCustom ? '' : 'text-muted-foreground'}
                        >
                          {count} người
                        </Badge>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
