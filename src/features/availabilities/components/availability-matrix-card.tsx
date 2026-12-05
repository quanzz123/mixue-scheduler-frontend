import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { WEEKDAY_LABELS } from '../constants';

interface AvailabilityMatrixCardProps {
  /** Toolbar rendered in the card header. */
  toolbar: ReactNode;
  /** Week day dates, formatted `DD/MM`, one per column. */
  dayDates: string[];
  /** Staff rows (`AvailabilityStaffRow`). */
  children: ReactNode;
  isDirty: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

export function AvailabilityMatrixCard({
  toolbar,
  dayDates,
  children,
  isDirty,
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
      <CardFooter className='justify-end gap-2'>
        <Button variant='outline' disabled={!isDirty} onClick={onDiscard}>
          Hủy thay đổi
        </Button>
        <Button disabled={!isDirty} onClick={onSave}>
          LƯU TẤT CẢ
        </Button>
      </CardFooter>
    </Card>
  );
}
