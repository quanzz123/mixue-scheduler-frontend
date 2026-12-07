import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { StoreStaffMember } from '../api/types';

interface ScheduleCellDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeLabel: string;
  dayLabel: string;
  dateLabel: string;
  periodLabel: string;
  requiredStaff: number;
  selectedDraftIds: string[];
  publishedUserIds: Set<string>;
  staffList: StoreStaffMember[];
  isLoadingStaff: boolean;
  availableUserIds: Set<string>;
  conflictStoreByUser: Map<string, string>;
  onToggleUser: (userId: string) => void;
}

export function ScheduleCellDialog({
  open,
  onOpenChange,
  storeLabel,
  dayLabel,
  dateLabel,
  periodLabel,
  requiredStaff,
  selectedDraftIds,
  publishedUserIds,
  staffList,
  isLoadingStaff,
  availableUserIds,
  conflictStoreByUser,
  onToggleUser
}: ScheduleCellDialogProps) {
  const { t } = useTranslation();
  const totalSelected = selectedDraftIds.length + publishedUserIds.size;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-lg' showCloseButton={false}>
        <DialogHeader className='flex-row items-start justify-between gap-4 space-y-0'>
          <div className='flex flex-col gap-1'>
            <DialogTitle className='text-base'>
              {storeLabel} · {periodLabel}
            </DialogTitle>
            <DialogDescription>
              {dayLabel} {dateLabel} ·{' '}
              {t('schedules.cellDialog.peopleCount', {
                selected: totalSelected,
                required: requiredStaff
              })}
            </DialogDescription>
          </div>
          <Button type='button' variant='outline' size='sm' onClick={() => onOpenChange(false)}>
            {t('actions.done')}
          </Button>
        </DialogHeader>

        <div className='flex max-h-[60vh] flex-col gap-2 overflow-y-auto pr-1'>
          {isLoadingStaff ? (
            Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className='h-12 w-full' />)
          ) : staffList.length === 0 ? (
            <p className='py-6 text-center text-sm text-muted-foreground'>
              {t('schedules.cellDialog.emptyStaff')}
            </p>
          ) : (
            staffList.map((staff) => {
              const isPublished = publishedUserIds.has(staff.userId);
              const isDraftChecked = selectedDraftIds.includes(staff.userId);
              const checked = isPublished || isDraftChecked;
              const conflictStore = conflictStoreByUser.get(staff.userId);
              const isAvailable = availableUserIds.has(staff.userId);
              const isUnavailablePartTime = staff.role === 'PART_TIME' && !isAvailable;
              const disabled =
                isPublished || Boolean(conflictStore) || (isUnavailablePartTime && !isDraftChecked);

              return (
                <label
                  key={staff.userId}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 transition-colors',
                    disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-muted/50',
                    checked && 'border-primary/60 bg-primary/5'
                  )}
                >
                  <div className='flex items-center gap-3'>
                    <Checkbox
                      checked={checked}
                      disabled={disabled}
                      onCheckedChange={() => {
                        if (!disabled) onToggleUser(staff.userId);
                      }}
                    />
                    <div className='flex flex-col'>
                      <span className='text-sm font-medium'>{staff.fullName}</span>
                      <span className='text-xs text-muted-foreground'>
                        {t(`roles.${staff.role}`)}
                        {staff.isPrimary
                          ? t('schedules.cellDialog.primaryBadge')
                          : t('schedules.cellDialog.supportBadge')}
                      </span>
                    </div>
                  </div>

                  {isPublished ? (
                    <Badge variant='default'>{t('schedules.cellDialog.published')}</Badge>
                  ) : conflictStore ? (
                    <Badge
                      variant='outline'
                      className='border-danger/40 bg-danger-soft text-danger'
                    >
                      {t('schedules.cellDialog.conflict', { store: conflictStore })}
                    </Badge>
                  ) : staff.role === 'SHIFT_LEADER' ? (
                    <Badge variant='outline' className='border-info/40 bg-info-soft text-info'>
                      {t('roles.SHIFT_LEADER')}
                    </Badge>
                  ) : isAvailable ? (
                    <Badge
                      variant='outline'
                      className='border-success/40 bg-success-soft text-success'
                    >
                      {staff.isPrimary
                        ? t('schedules.cellDialog.availablePrimary')
                        : t('schedules.cellDialog.available')}
                    </Badge>
                  ) : (
                    <Badge
                      variant='outline'
                      className='border-warning/40 bg-warning-soft text-warning'
                    >
                      {t('schedules.cellDialog.notAvailable')}
                    </Badge>
                  )}
                </label>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
