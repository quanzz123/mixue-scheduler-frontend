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
  return (
    <Tabs defaultValue='info'>
      <TabsList>
        <TabsTrigger value='info'>Thông tin</TabsTrigger>
        <TabsTrigger value='staff'>Nhân viên ({store.staffCount})</TabsTrigger>
        <TabsTrigger value='shift-requirements'>Định mức ca</TabsTrigger>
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
  return (
    <DataTableDetailGrid>
      <DataTableDetailItem label='Tên cửa hàng'>{store.name}</DataTableDetailItem>
      <DataTableDetailItem label='Nhân sự / ca'>{store.staffPerShift}</DataTableDetailItem>
      <DataTableDetailItem label='Tổng nhân viên'>{store.staffCount}</DataTableDetailItem>
      <DataTableDetailItem label='Ngày tạo'>{formatDate(store.createdAt)}</DataTableDetailItem>
      <DataTableDetailItem label='Địa chỉ' fullWidth>
        {store.address}
      </DataTableDetailItem>
      <DataTableDetailItem label='Cập nhật lần cuối'>
        {formatDate(store.updatedAt)}
      </DataTableDetailItem>
    </DataTableDetailGrid>
  );
}
