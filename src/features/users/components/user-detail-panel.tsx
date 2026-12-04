import { Badge } from '@/components/ui/badge';
import {
  DataTableDetailGrid,
  DataTableDetailItem
} from '@/components/data-table/data-table-detail';
import type { User } from '../api/types';
import { ROLE_LABELS } from './users-table/options';

export function UserDetail({ user }: { user: User }) {
  return (
    <DataTableDetailGrid>
      <DataTableDetailItem label='Số điện thoại'>{user.phone}</DataTableDetailItem>
      <DataTableDetailItem label='Vai trò'>{ROLE_LABELS[user.role]}</DataTableDetailItem>
      <DataTableDetailItem label='Trạng thái'>
        <Badge variant={user.isActive ? 'default' : 'secondary'}>
          {user.isActive ? 'Hoạt động' : 'Đã khóa'}
        </Badge>
      </DataTableDetailItem>
      <DataTableDetailItem label='Giờ tối đa / tuần'>
        {user.maxHoursPerWeek ?? '—'}
      </DataTableDetailItem>
      <DataTableDetailItem label='Cửa hàng' fullWidth>
        {user.stores?.length ? (
          <ul className='flex flex-wrap gap-2'>
            {user.stores.map((store) => (
              <li key={store.storeId}>
                <Badge variant={store.isPrimary ? 'default' : 'outline'}>
                  {store.storeName}
                  {store.isPrimary ? ' (chính)' : ''}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          '—'
        )}
      </DataTableDetailItem>
    </DataTableDetailGrid>
  );
}
