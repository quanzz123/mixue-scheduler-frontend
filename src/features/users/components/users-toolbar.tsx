import type { ReactTable } from '@tanstack/react-table';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import type { DataTableFeatures } from '@/lib/data-table-features';
import type { User } from '../api/types';

/**
 * Toolbar of the users table: column filters (search, role, status) and view options.
 * User-specific actions can be added here as children.
 */
export function UsersToolbar({ table }: { table: ReactTable<DataTableFeatures, User, unknown> }) {
  return <DataTableToolbar table={table} />;
}
