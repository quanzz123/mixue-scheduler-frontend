import type * as React from 'react';
import { cn } from '@/lib/utils';

/** Responsive grid for the content of an expanded row (`renderRowDetail`). */
export function DataTableDetailGrid({ className, ...props }: React.ComponentProps<'dl'>) {
  return (
    <dl
      data-slot='data-table-detail-grid'
      className={cn(
        'grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0',
        className
      )}
      {...props}
    />
  );
}

interface DataTableDetailItemProps {
  label: React.ReactNode;
  children: React.ReactNode;
  /** Stretch across the whole row of the grid (long values, lists). */
  fullWidth?: boolean;
  className?: string;
}

export function DataTableDetailItem({
  label,
  children,
  fullWidth,
  className
}: DataTableDetailItemProps) {
  return (
    <div
      data-slot='data-table-detail-item'
      className={cn('flex flex-col gap-1', fullWidth && 'col-span-full', className)}
    >
      <dt className='text-xs font-medium text-muted-foreground'>{label}</dt>
      <dd className='text-sm wrap-break-word'>{children}</dd>
    </div>
  );
}
