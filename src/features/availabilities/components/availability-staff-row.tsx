import { useTranslation } from 'react-i18next';
import { Icons } from '@/components/icons';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { SHIFT_PERIODS, type ShiftPeriod } from '../constants';

export interface AvailabilityStaff {
  id: string;
  fullName: string;
  phone: string;
  stores: { id: string; name: string; isPrimary: boolean }[];
  /** Selected cells, keyed as `${dayIndex}:${period}` (dayIndex 0 = Monday). */
  slots: string[];
}

export const slotKey = (dayIndex: number, period: ShiftPeriod) => `${dayIndex}:${period}`;

interface AvailabilityStaffRowProps {
  staff: AvailabilityStaff;
  dayCount: number;
  selected: boolean;
  onSelectChange: (checked: boolean) => void;
  onToggleSlot: (dayIndex: number, period: ShiftPeriod) => void;
}

export function AvailabilityStaffRow({
  staff,
  dayCount,
  selected,
  onSelectChange,
  onToggleSlot
}: AvailabilityStaffRowProps) {
  const { t } = useTranslation();
  const submitted = staff.slots.length > 0;
  const storeText = staff.stores
    .map((s) => (s.isPrimary ? `${s.name} ${t('availabilities.primarySuffix')}` : s.name))
    .join(', ');

  return (
    <tr className='border-t'>
      <td className='px-3 py-2 align-middle'>
        <div className='flex items-start gap-2'>
          <Checkbox
            checked={selected}
            onCheckedChange={(v) => onSelectChange(Boolean(v))}
            aria-label={t('stores.staffDialog.selectAria', { name: staff.fullName })}
            className='mt-1'
          />
          <div className='min-w-0'>
            <div className='truncate font-medium'>{staff.fullName}</div>
            <div className='truncate text-xs text-muted-foreground'>
              {staff.phone} · {storeText}
            </div>
            {submitted ? (
              <div className='text-xs text-muted-foreground'>
                {t('availabilities.registeredShifts', { count: staff.slots.length })}
              </div>
            ) : (
              <div className='flex items-center gap-1 text-xs text-warning'>
                <Icons.warning className='h-3 w-3' /> {t('availabilities.notSubmitted')}
              </div>
            )}
          </div>
        </div>
      </td>
      {Array.from({ length: dayCount }, (_, dayIndex) => (
        <td key={dayIndex} className='px-1 py-2 text-center align-middle'>
          <div className='flex justify-center gap-1'>
            {SHIFT_PERIODS.map((p) => {
              const active = staff.slots.includes(slotKey(dayIndex, p.value));
              const periodTitle = t(`periods.title.${p.value}`);
              const periodLabel = t(`periods.short.${p.value}`);
              return (
                <button
                  key={p.value}
                  type='button'
                  title={periodTitle}
                  aria-pressed={active}
                  aria-label={`${staff.fullName} - ${periodTitle}`}
                  onClick={() => onToggleSlot(dayIndex, p.value)}
                  className={cn(
                    'flex size-7 items-center justify-center rounded-md border text-xs transition-colors',
                    active
                      ? 'border-success bg-success font-semibold text-white hover:bg-success/90 dark:text-background'
                      : 'text-muted-foreground hover:bg-muted'
                  )}
                >
                  {periodLabel}
                </button>
              );
            })}
          </div>
        </td>
      ))}
    </tr>
  );
}
