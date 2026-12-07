import { useTranslation } from 'react-i18next';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

export type StoreOption = { id: string; name: string };

interface AvailabilityToolbarProps {
  weekLabel: string;
  stores: StoreOption[];
  storeId: string;
  onStoreChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onBulkImport: () => void;
  onCopyLastWeek: () => void;
  submittedCount: number;
  totalCount: number;
}

export function AvailabilityToolbar({
  weekLabel,
  stores,
  storeId,
  onStoreChange,
  search,
  onSearchChange,
  onPrevWeek,
  onNextWeek,
  onBulkImport,
  onCopyLastWeek,
  submittedCount,
  totalCount
}: AvailabilityToolbarProps) {
  const { t } = useTranslation();
  const pendingCount = totalCount - submittedCount;

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <NativeSelect
          aria-label={t('availabilities.selectStoreAria')}
          value={storeId}
          onChange={(e) => onStoreChange(e.target.value)}
        >
          <option value=''>{t('availabilities.allStores')}</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </NativeSelect>
        <div className='flex items-center gap-1'>
          <Button
            variant='outline'
            size='icon'
            aria-label={t('availabilities.prevWeek')}
            onClick={onPrevWeek}
          >
            <Icons.chevronLeft className='h-4 w-4' />
          </Button>
          <span className='min-w-36 text-center text-sm font-medium'>{weekLabel}</span>
          <Button
            variant='outline'
            size='icon'
            aria-label={t('availabilities.nextWeek')}
            onClick={onNextWeek}
          >
            <Icons.chevronRight className='h-4 w-4' />
          </Button>
        </div>
        <div className='relative min-w-48 flex-1 sm:max-w-xs'>
          <Icons.search className='pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('availabilities.searchPlaceholder')}
            aria-label={t('availabilities.searchAria')}
            className='pl-8'
          />
        </div>
        <Button className='ml-auto' onClick={onBulkImport}>
          <Icons.upload className='mr-1 h-4 w-4' /> {t('availabilities.bulkImport')}
        </Button>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-2 text-sm'>
        <div className='flex flex-wrap items-center gap-4'>
          <span className='flex items-center gap-1.5'>
            <span className='size-2 rounded-full bg-success' />
            {t('availabilities.submitted')}{' '}
            <b>
              {t('availabilities.staffCount', { submitted: submittedCount, total: totalCount })}
            </b>
          </span>
          <span className='flex items-center gap-1.5'>
            <span className='size-2 rounded-full bg-warning' />
            {t('availabilities.pending')}{' '}
            <b>{t('availabilities.pendingCount', { count: pendingCount })}</b>
          </span>
        </div>
      </div>
    </div>
  );
}
