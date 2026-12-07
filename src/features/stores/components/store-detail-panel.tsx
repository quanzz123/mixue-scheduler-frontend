import { useTranslation } from 'react-i18next';
import {
  DataTableDetailGrid,
  DataTableDetailItem
} from '@/components/data-table/data-table-detail';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Store } from '../api/types';
import { StoreShiftRequirementsTab } from './store-shift-requirements-tab';
import { StoreStaffTab } from './store-staff-tab';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

function formatDate(value?: string) {
  return value ? dateFormatter.format(new Date(value)) : '—';
}

/** Content of an expanded store row: store info and its staff, in two tabs. */
export function StoreDetail({ store }: { store: Store }) {
  const { t } = useTranslation();

  return (
    <Tabs defaultValue='info'>
      <TabsList>
        <TabsTrigger value='info'>{t('stores.tabs.info')}</TabsTrigger>
        <TabsTrigger value='staff'>
          {t('stores.tabs.staff', { count: store.staffCount })}
        </TabsTrigger>
        <TabsTrigger value='shift-requirements'>{t('stores.tabs.shiftRequirements')}</TabsTrigger>
      </TabsList>
      <TabsContent value='info' className='pt-4'>
        <StoreInfoTab store={store} />
      </TabsContent>
      {/* Inactive panels are unmounted, so the staff request only fires once this tab opens. */}
      <TabsContent value='staff' className='pt-4'>
        <StoreStaffTab storeId={store.id} />
      </TabsContent>
      <TabsContent value='shift-requirements' className='pt-4'>
        <StoreShiftRequirementsTab store={store} />
      </TabsContent>
    </Tabs>
  );
}

function StoreInfoTab({ store }: { store: Store }) {
  const { t } = useTranslation();

  return (
    <DataTableDetailGrid>
      <DataTableDetailItem label={t('stores.fields.name')}>{store.name}</DataTableDetailItem>
      <DataTableDetailItem label={t('stores.fields.staffPerShift')}>
        {store.staffPerShift}
      </DataTableDetailItem>
      <DataTableDetailItem label={t('stores.fields.staffCount')}>
        {store.staffCount}
      </DataTableDetailItem>
      <DataTableDetailItem label={t('stores.fields.createdAt')}>
        {formatDate(store.createdAt)}
      </DataTableDetailItem>
      <DataTableDetailItem label={t('stores.fields.address')} fullWidth>
        {store.address}
      </DataTableDetailItem>
      <DataTableDetailItem label={t('stores.fields.updatedAt')}>
        {formatDate(store.updatedAt)}
      </DataTableDetailItem>
    </DataTableDetailGrid>
  );
}
