import type { Column, ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getColumnOptions } from '@/lib/data-table-parsers';
import type { Store } from '../../api/types';
import { CellAction } from './cell-action';
import { storesColumnConfigs } from './search-params';

export const columns: ColumnDef<DataTableFeatures, Store>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    ...getColumnOptions(storesColumnConfigs.name),
    header: ({ column }: { column: Column<DataTableFeatures, Store, unknown> }) => (
      <DataTableColumnHeader column={column} label='Tên cửa hàng' />
    ),
    cell: ({ row }) => <span className='font-medium'>{row.original.name}</span>,
    meta: {
      label: 'Tên cửa hàng',
      placeholder: 'Tìm theo tên hoặc địa chỉ...',
      variant: storesColumnConfigs.name.variant,
      icon: Icons.text
    }
  },
  {
    accessorKey: 'address',
    header: 'Địa chỉ'
  },
  {
    accessorKey: 'staffPerShift',
    header: 'Nhân viên / ca'
  },
  {
    accessorKey: 'staffCount',
    header: 'Tổng nhân viên'
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
