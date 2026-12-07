import { useTranslation } from 'react-i18next';
import { Icons } from '@/components/icons';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { ScheduleStatus, ShiftPeriod } from '../api/types';

export type WeekDayColumn = {
  key: string; // YYYY-MM-DD
  dayOfWeek: number; // 0..6
  label: string;
  date: string; // DD/MM
};

export const SCHEDULE_PERIODS: Array<{
  key: ShiftPeriod;
  label: string;
  time: string;
  chipClass: string;
}> = [
  {
    key: 'MORNING',
    label: 'Ca sáng',
    time: '08:00 - 12:00',
    chipClass: 'border-l-[3px] border-l-shift-morning bg-shift-morning-soft text-shift-morning-ink'
  },
  {
    key: 'AFTERNOON',
    label: 'Ca chiều',
    time: '13:00 - 17:00',
    chipClass:
      'border-l-[3px] border-l-shift-afternoon bg-shift-afternoon-soft text-shift-afternoon-ink'
  },
  {
    key: 'EVENING',
    label: 'Ca tối',
    time: '18:00 - 22:00',
    chipClass: 'border-l-[3px] border-l-shift-evening bg-shift-evening-soft text-shift-evening-ink'
  }
];

export type CellAssignedPerson = {
  userId: string;
  fullName: string;
  status: ScheduleStatus;
};

interface SchedulesMatrixProps {
  days: WeekDayColumn[];
  requirements: Record<string, number>;
  defaultStaffPerShift: number;
  cellPeople: Record<string, CellAssignedPerson[]>;
  onCellClick: (workDate: string, period: ShiftPeriod) => void;
  onRemoveDraftStaff: (workDate: string, period: ShiftPeriod, userId: string) => void;
}

export function SchedulesMatrix({
  days,
  requirements,
  defaultStaffPerShift,
  cellPeople,
  onCellClick,
  onRemoveDraftStaff
}: SchedulesMatrixProps) {
  const { t } = useTranslation();

  return (
    <div className='flex flex-col gap-2.5'>
      <div className='overflow-x-auto rounded-lg border bg-card'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='sticky left-0 z-10 w-[108px] min-w-[108px] bg-card text-center text-xs tracking-wider uppercase sm:w-[125px] sm:min-w-[125px]'>
                {t('schedules.matrix.shiftHeader')}
              </TableHead>
              {days.map((day) => (
                <TableHead key={day.key} className='min-w-[120px] text-center sm:min-w-[135px]'>
                  <div className='flex flex-col items-center'>
                    <span className='font-semibold'>{day.label}</span>
                    <span className='text-xs font-normal text-muted-foreground'>{day.date}</span>
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {SCHEDULE_PERIODS.map((period) => (
              <TableRow key={period.key} className='align-top'>
                <TableCell className='sticky left-0 z-10 bg-card pt-3.5'>
                  <div className='flex flex-col items-start gap-1'>
                    <span
                      className={cn(
                        'inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold',
                        period.chipClass
                      )}
                    >
                      {t(`periods.${period.key}`)}
                    </span>
                    <span className='text-[11px] text-muted-foreground sm:text-xs'>
                      {period.time}
                    </span>
                  </div>
                </TableCell>

                {days.map((day) => {
                  const key = `${day.key}|${period.key}`;
                  const required =
                    requirements[`${day.dayOfWeek}|${period.key}`] ?? defaultStaffPerShift;
                  const people = cellPeople[key] ?? [];
                  const assignedCount = people.length;
                  const missing = Math.max(0, required - assignedCount);

                  const isFull = assignedCount >= required;
                  const isPartial = assignedCount > 0 && assignedCount < required;

                  return (
                    <TableCell key={day.key} className='p-1.5'>
                      <div
                        role='button'
                        tabIndex={0}
                        onClick={() => onCellClick(day.key, period.key)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onCellClick(day.key, period.key);
                          }
                        }}
                        className={cn(
                          'flex min-h-[112px] cursor-pointer flex-col gap-2 rounded-md border p-2 transition-colors',
                          isFull && 'border-success/50 bg-success-soft/60 hover:bg-success-soft',
                          isPartial && 'border-warning/50 bg-warning-soft/60 hover:bg-warning-soft',
                          !isFull &&
                            !isPartial &&
                            'border-danger/60 bg-danger-soft/50 hover:bg-danger-soft'
                        )}
                      >
                        <div className='flex items-center justify-between text-xs font-semibold'>
                          <span>
                            {assignedCount}/{required}
                          </span>
                          {isFull ? (
                            <Icons.check className='h-3.5 w-3.5 text-success' />
                          ) : (
                            <span
                              className={cn(
                                'text-[11px] font-medium',
                                isPartial ? 'text-warning' : 'text-danger'
                              )}
                            >
                              {t('schedules.matrix.missing', { count: missing })}
                            </span>
                          )}
                        </div>

                        <div className='flex flex-col gap-1'>
                          {people.map((person) => (
                            <div
                              key={person.userId}
                              className='flex items-center justify-between gap-1 rounded border border-border/60 bg-background/80 px-2 py-1 text-xs'
                            >
                              <span className='truncate font-medium'>{person.fullName}</span>
                              {person.status === 'PUBLISHED' ? (
                                <Icons.check className='h-3 w-3 shrink-0 text-success' />
                              ) : (
                                <button
                                  type='button'
                                  aria-label={t('schedules.matrix.removeStaffAria', {
                                    name: person.fullName
                                  })}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onRemoveDraftStaff(day.key, period.key, person.userId);
                                  }}
                                  className='shrink-0 text-muted-foreground hover:text-foreground'
                                >
                                  <Icons.close className='h-3 w-3' />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className='flex flex-wrap items-center gap-4 px-1 text-xs text-muted-foreground'>
        <span className='flex items-center gap-1.5'>
          <span className='h-3 w-3 rounded-sm border border-success/60 bg-success-soft' />
          <span>{t('schedules.matrix.legendFull')}</span>
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='h-3 w-3 rounded-sm border border-warning/60 bg-warning-soft' />
          <span>{t('schedules.matrix.legendPartial')}</span>
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='h-3 w-3 rounded-sm border border-danger/60 bg-danger-soft' />
          <span>{t('schedules.matrix.legendEmpty')}</span>
        </span>
        <span className='text-muted-foreground/80'>{t('schedules.matrix.legendHint')}</span>
      </div>
    </div>
  );
}
