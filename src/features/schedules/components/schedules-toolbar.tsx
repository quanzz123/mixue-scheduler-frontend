import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';

export type ScheduleStatusFilter = 'DRAFT' | 'PUBLISHED';

interface SchedulesToolbarProps {
  weekLabel: string;
  statusFilter: ScheduleStatusFilter;
  onStatusFilterChange: (status: ScheduleStatusFilter) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onAutoFillStore: () => void;
  onOpenAutoFillMulti: () => void;
  onClearStore: () => void;
  onExportStore: () => void;
  onExportAll: () => void;
  disabled?: boolean;
  isAutoGenerating?: boolean;
  isExportingStore?: boolean;
  isExporting?: boolean;
}

export function SchedulesToolbar({
  weekLabel,
  statusFilter,
  onStatusFilterChange,
  onPrevWeek,
  onNextWeek,
  onAutoFillStore,
  onOpenAutoFillMulti,
  onClearStore,
  onExportStore,
  onExportAll,
  disabled,
  isAutoGenerating,
  isExportingStore,
  isExporting
}: SchedulesToolbarProps) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2.5'>
      <div className='flex flex-wrap items-center gap-2'>
        <div className='flex items-center gap-1 rounded-md border bg-background px-1.5 py-1'>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='h-7 w-7'
            onClick={onPrevWeek}
            disabled={disabled}
          >
            <Icons.chevronLeft className='h-4 w-4' />
          </Button>
          <span className='min-w-[165px] text-center text-sm font-medium'>{weekLabel}</span>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='h-7 w-7'
            onClick={onNextWeek}
            disabled={disabled}
          >
            <Icons.chevronRight className='h-4 w-4' />
          </Button>
        </div>

        <NativeSelect
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value as ScheduleStatusFilter)}
          disabled={disabled}
          className='w-[195px]'
        >
          <NativeSelectOption value='DRAFT'>Bản nháp (DRAFT)</NativeSelectOption>
          <NativeSelectOption value='PUBLISHED'>Đã công bố (PUBLISHED)</NativeSelectOption>
        </NativeSelect>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={onAutoFillStore}
          disabled={disabled}
        >
          {isAutoGenerating ? (
            <Spinner className='mr-1.5 h-4 w-4' />
          ) : (
            <Icons.sparkles className='mr-1.5 h-4 w-4 text-amber-500' />
          )}
          Tự động xếp cửa hàng này
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={onOpenAutoFillMulti}
          disabled={disabled}
        >
          <Icons.sparkles className='mr-1.5 h-4 w-4 text-primary' />
          Tự động xếp nhiều cửa hàng
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={onClearStore}
          disabled={disabled}
        >
          Xóa lịch nháp cửa hàng này
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={onExportStore}
          disabled={disabled || isExportingStore}
        >
          {isExportingStore ? (
            <Spinner className='mr-1.5 h-4 w-4' />
          ) : (
            <Icons.upload className='mr-1.5 h-4 w-4 rotate-180' />
          )}
          Xuất lịch cửa hàng này
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={onExportAll}
          disabled={disabled || isExporting}
        >
          {isExporting ? (
            <Spinner className='mr-1.5 h-4 w-4' />
          ) : (
            <Icons.upload className='mr-1.5 h-4 w-4 rotate-180' />
          )}
          Xuất lịch tất cả
        </Button>
      </div>
    </div>
  );
}
