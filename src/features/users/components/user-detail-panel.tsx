import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import {
  DataTableDetailGrid,
  DataTableDetailItem
} from '@/components/data-table/data-table-detail';
import type { User } from '../api/types';

export function UserDetail({ user }: { user: User }) {
  const { t } = useTranslation();

  return (
    <DataTableDetailGrid>
      <DataTableDetailItem label={t('users.fields.phone')}>{user.phone}</DataTableDetailItem>
      <DataTableDetailItem label={t('users.fields.role')}>
        {t(`roles.${user.role}`)}
      </DataTableDetailItem>
      <DataTableDetailItem label={t('users.fields.status')}>
        <Badge variant={user.isActive ? 'default' : 'secondary'}>
          {user.isActive ? t('users.status.active') : t('users.status.inactive')}
        </Badge>
      </DataTableDetailItem>
      <DataTableDetailItem label={t('users.fields.maxHoursPerWeek')}>
        {user.maxHoursPerWeek ?? '—'}
      </DataTableDetailItem>
      <DataTableDetailItem label={t('users.fields.stores')} fullWidth>
        {user.stores?.length ? (
          <ul className='flex flex-wrap gap-2'>
            {user.stores.map((store) => (
              <li key={store.storeId}>
                <Badge variant={store.isPrimary ? 'default' : 'outline'}>
                  {store.storeName}
                  {store.isPrimary ? t('users.fields.primaryTag') : ''}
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
