import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import type { User } from '../../api/types';
import type { Column, ColumnDef } from '@tanstack/react-table';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getColumnOptions } from '@/lib/data-table-parsers';
import { Icons } from '@/components/icons';
import { CellAction } from './cell-action';
import { usersColumnConfigs } from './search-params';
import { ROLE_LABELS, ROLE_OPTIONS } from './options';

export const columns: ColumnDef<DataTableFeatures, User>[] = [
  {
    id: 'name',
    accessorKey: 'fullName',
    ...getColumnOptions(usersColumnConfigs.name),
    header: ({ column }: { column: Column<DataTableFeatures, User, unknown> }) => (
      <DataTableColumnHeader column={column} label='Name' />
    ),
    cell: ({ row }) => <span className='font-medium'>{row.original.fullName}</span>,
    meta: {
      label: 'Name',
      placeholder: 'Tìm theo tên hoặc SĐT...',
      variant: usersColumnConfigs.name.variant,
      icon: Icons.text
    }
  },
  {
    accessorKey: 'phone',
    header: 'SĐT'
  },
  {
    id: 'role',
    accessorKey: 'role',
    ...getColumnOptions(usersColumnConfigs.role),
    header: ({ column }: { column: Column<DataTableFeatures, User, unknown> }) => (
      <DataTableColumnHeader column={column} label='Vai trò' />
    ),
    cell: ({ cell }) => {
      return <Badge variant='outline'>{ROLE_LABELS[cell.getValue<User['role']>()]}</Badge>;
    },
    meta: {
      label: 'Vai trò',
      variant: usersColumnConfigs.role.variant,
      options: ROLE_OPTIONS
    }
  },
  {
    id: 'isActive',
    accessorKey: 'isActive',
    header: 'TRẠNG THÁI',
    cell: ({ row }) =>
      row.original.isActive ? <Badge>Hoạt động</Badge> : <Badge variant='secondary'>Đã khóa</Badge>
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
