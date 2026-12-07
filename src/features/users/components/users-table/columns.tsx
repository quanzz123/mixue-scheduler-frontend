import type { Column, ColumnDef } from '@tanstack/react-table';
import type { TFunction } from 'i18next';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getColumnOptions } from '@/lib/data-table-parsers';
import type { User } from '../../api/types';
import { CellAction } from './cell-action';
import { usersColumnConfigs } from './search-params';

export function getColumns(t: TFunction): ColumnDef<DataTableFeatures, User>[] {
  return [
    {
      id: 'name',
      accessorKey: 'fullName',
      ...getColumnOptions(usersColumnConfigs.name),
      header: ({ column }: { column: Column<DataTableFeatures, User, unknown> }) => (
        <DataTableColumnHeader column={column} label={t('users.fields.fullName')} />
      ),
      cell: ({ row }) => <span className='font-medium'>{row.original.fullName}</span>,
      meta: {
        label: t('users.fields.fullName'),
        placeholder: t('users.searchPlaceholder'),
        variant: usersColumnConfigs.name.variant,
        icon: Icons.text
      }
    },
    {
      accessorKey: 'phone',
      header: t('users.fields.phoneShort')
    },
    {
      id: 'role',
      accessorKey: 'role',
      ...getColumnOptions(usersColumnConfigs.role),
      header: ({ column }: { column: Column<DataTableFeatures, User, unknown> }) => (
        <DataTableColumnHeader column={column} label={t('users.fields.role')} />
      ),
      cell: ({ cell }) => (
        <Badge variant='outline'>{t(`roles.${cell.getValue<User['role']>()}`)}</Badge>
      ),
      meta: {
        label: t('users.fields.role'),
        variant: usersColumnConfigs.role.variant,
        options: [
          { label: t('roles.ADMIN'), value: 'ADMIN' },
          { label: t('roles.SHIFT_LEADER'), value: 'SHIFT_LEADER' },
          { label: t('roles.PART_TIME'), value: 'PART_TIME' }
        ]
      }
    },
    {
      id: 'isActive',
      accessorKey: 'isActive',
      header: t('users.fields.status'),
      cell: ({ row }) =>
        row.original.isActive ? (
          <Badge>{t('users.status.active')}</Badge>
        ) : (
          <Badge variant='secondary'>{t('users.status.inactive')}</Badge>
        )
    },
    {
      id: 'actions',
      cell: ({ row }) => <CellAction data={row.original} />
    }
  ];
}
