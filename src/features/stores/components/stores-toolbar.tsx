import type { ReactTable } from '@tanstack/react-table';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import type { DataTableFeatures } from '@/lib/data-table-features';
import type { Store } from '../api/types';

/**
 * Toolbar of the stores table: the column filters (name search) and view options.
 * Store-specific actions can be added here as children.
 */
export function StoresToolbar({ table }: { table: ReactTable<DataTableFeatures, Store, unknown> }) {
  return <DataTableToolbar table={table} />;
}
