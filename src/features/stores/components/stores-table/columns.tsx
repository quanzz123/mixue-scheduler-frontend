import type { Column, ColumnDef } from '@tanstack/react-table';
import type { TFunction } from 'i18next';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Icons } from '@/components/icons';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getColumnOptions } from '@/lib/data-table-parsers';
import type { Store } from '../../api/types';
import { CellAction } from './cell-action';
import { storesColumnConfigs } from './search-params';

export function getColumns(t: TFunction): ColumnDef<DataTableFeatures, Store>[] {
  return [
    {
      id: 'name',
      accessorKey: 'name',
      ...getColumnOptions(storesColumnConfigs.name),
      header: ({ column }: { column: Column<DataTableFeatures, Store, unknown> }) => (
        <DataTableColumnHeader column={column} label={t('stores.fields.name')} />
      ),
      cell: ({ row }) => <span className='font-medium'>{row.original.name}</span>,
      meta: {
        label: t('stores.fields.name'),
        placeholder: t('stores.searchPlaceholder'),
        variant: storesColumnConfigs.name.variant,
        icon: Icons.text
      }
    },
    {
      accessorKey: 'address',
      header: t('stores.fields.address')
    },
    {
      accessorKey: 'staffPerShift',
      header: t('stores.fields.staffPerShift')
    },
    {
      accessorKey: 'staffCount',
      header: t('stores.fields.staffCount')
    },
    {
      id: 'actions',
      cell: ({ row }) => <CellAction data={row.original} />
    }
  ];
}
