import { cn } from '@/lib/utils';

export type SystemStaffShiftCount = {
  userId: string;
  fullName: string;
  primaryStoreName?: string;
  shiftCount: number;
};

interface SchedulesStaffHoursProps {
  items: SystemStaffShiftCount[];
}

export function SchedulesStaffHours({ items }: SchedulesStaffHoursProps) {
  return (
    <div className='rounded-lg border bg-card p-3.5'>
      <h3 className='mb-3 text-sm font-semibold'>Số ca trong tuần (toàn hệ thống)</h3>
      {items.length === 0 ? (
        <p className='py-4 text-center text-xs text-muted-foreground'>Chưa có nhân viên nào.</p>
      ) : (
        <div className='grid max-h-[340px] grid-cols-1 gap-x-4 divide-y divide-border/50 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3 xl:max-h-[420px] xl:grid-cols-1'>
          {items.map((item) => (
            <div key={item.userId} className='flex items-center justify-between py-2 text-xs'>
              <div className='min-w-0 truncate pr-2'>
                <span className='font-medium text-foreground'>{item.fullName}</span>
                {item.primaryStoreName ? (
                  <span className='text-muted-foreground'> · {item.primaryStoreName}</span>
                ) : null}
              </div>
              <span
                className={cn(
                  'shrink-0 font-semibold',
                  item.shiftCount > 0 ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {item.shiftCount} ca
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
