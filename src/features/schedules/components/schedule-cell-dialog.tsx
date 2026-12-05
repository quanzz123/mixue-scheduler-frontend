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
              {dayLabel} {dateLabel} · {totalSelected}/{requiredStaff} người
            </DialogDescription>
          </div>
          <Button type='button' variant='outline' size='sm' onClick={() => onOpenChange(false)}>
            Xong
          </Button>
        </DialogHeader>

        <div className='flex max-h-[60vh] flex-col gap-2 overflow-y-auto pr-1'>
          {isLoadingStaff ? (
            Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className='h-12 w-full' />)
          ) : staffList.length === 0 ? (
            <p className='py-6 text-center text-sm text-muted-foreground'>
              Cửa hàng này chưa có nhân viên nào được phân công.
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
                        {staff.role === 'SHIFT_LEADER' ? 'Trưởng ca' : 'Part-time'}
                        {staff.isPrimary ? ' · CS chính' : ' · Hỗ trợ'}
                      </span>
                    </div>
                  </div>

                  {isPublished ? (
                    <Badge variant='default'>Đã công bố</Badge>
                  ) : conflictStore ? (
                    <Badge
                      variant='outline'
                      className='border-red-500/40 bg-red-500/15 text-red-400'
                    >
                      Trùng ca · {conflictStore}
                    </Badge>
                  ) : staff.role === 'SHIFT_LEADER' ? (
                    <Badge
                      variant='outline'
                      className='border-blue-500/40 bg-blue-500/15 text-blue-400'
                    >
                      Trưởng ca
                    </Badge>
                  ) : isAvailable ? (
                    <Badge
                      variant='outline'
                      className='border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                    >
                      {staff.isPrimary ? 'Rảnh · CS chính' : 'Rảnh'}
                    </Badge>
                  ) : (
                    <Badge
                      variant='outline'
                      className='border-amber-500/40 bg-amber-500/15 text-amber-500'
                    >
                      Không đăng ký rảnh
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
