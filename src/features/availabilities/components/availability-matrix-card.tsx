import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { WEEKDAY_LABELS } from '../constants';

interface AvailabilityMatrixCardProps {
  /** Toolbar rendered in the card header. */
  toolbar: ReactNode;
  /** Week day dates, formatted `DD/MM`, one per column. */
  dayDates: string[];
  /** Staff rows (`AvailabilityStaffRow`). */
  children: ReactNode;
  /** Optional pagination controls rendered on the left of the footer. */
  pagination?: ReactNode;
  isDirty: boolean;
  isSaving?: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

export function AvailabilityMatrixCard({
  toolbar,
  dayDates,
  children,
  pagination,
  isDirty,
  isSaving = false,
  onDiscard,
  onSave
}: AvailabilityMatrixCardProps) {
  return (
    <Card>
      <CardHeader>{toolbar}</CardHeader>
      <CardContent className='px-0'>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-3xl border-collapse text-sm'>
            <thead>
              <tr className='bg-muted/50'>
                <th className='px-3 py-2 text-left text-xs font-semibold'>NHÂN VIÊN (Part-time)</th>
                {dayDates.map((date, i) => (
                  <th
                    key={WEEKDAY_LABELS[i]}
                    className='px-1 py-2 text-center text-xs font-semibold'
                  >
                    <div>{WEEKDAY_LABELS[i]}</div>
                    <div className='font-normal text-muted-foreground'>{date}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      </CardContent>
      <CardFooter className='flex-wrap items-center justify-between gap-4'>
        <div>{pagination}</div>
        <div className='ml-auto flex items-center gap-2'>
          <Button variant='outline' disabled={!isDirty || isSaving} onClick={onDiscard}>
            Hủy thay đổi
          </Button>
          <Button disabled={!isDirty || isSaving} onClick={onSave}>
            {isSaving ? <Spinner className='mr-1 h-4 w-4' /> : null}
            LƯU TẤT CẢ
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
