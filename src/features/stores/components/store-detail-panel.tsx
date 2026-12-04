import { useQuery } from '@tanstack/react-query';
import {
  DataTableDetailGrid,
  DataTableDetailItem
} from '@/components/data-table/data-table-detail';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ROLE_LABELS } from '@/lib/roles';
import { storeStaffQueryOptions } from '../api/queries';
import type { Store } from '../api/types';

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
      </TabsList>
      <TabsContent value='info' className='pt-4'>
        <StoreInfoTab store={store} />
      </TabsContent>
      {/* Inactive panels are unmounted, so the staff request only fires once this tab opens. */}
      <TabsContent value='staff' className='pt-4'>
        <StoreStaffTab storeId={store.id} />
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

function StoreStaffTab({ storeId }: { storeId: string }) {
  const { data, isPending, isError, error, refetch } = useQuery(storeStaffQueryOptions(storeId));

  if (isPending) {
    return (
      <div className='flex flex-col gap-2'>
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className='h-10 w-full' />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className='flex flex-col items-start gap-3'>
        <p className='text-sm text-destructive'>
          {error.message || 'Không thể tải danh sách nhân viên.'}
        </p>
        <Button variant='outline' size='sm' onClick={() => void refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  if (data.items.length === 0) {
    return (
      <p className='py-6 text-center text-sm text-muted-foreground'>
        Cửa hàng chưa có nhân viên nào.
      </p>
    );
  }

  return (
    <div className='rounded-lg border bg-background'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Họ và tên</TableHead>
            <TableHead>SĐT</TableHead>
            <TableHead>Vai trò</TableHead>
            <TableHead>Giờ tối đa / tuần</TableHead>
            <TableHead>Quán chính</TableHead>
            <TableHead>Trạng thái</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map((member) => (
            <TableRow key={member.userId}>
              <TableCell className='font-medium'>{member.fullName}</TableCell>
              <TableCell>{member.phone}</TableCell>
              <TableCell>
                <Badge variant='outline'>{ROLE_LABELS[member.role]}</Badge>
              </TableCell>
              <TableCell>{member.maxHoursPerWeek ?? '—'}</TableCell>
              <TableCell>{member.isPrimary ? <Badge>Quán chính</Badge> : '—'}</TableCell>
              <TableCell>
                {member.isActive ? (
                  <Badge>Hoạt động</Badge>
                ) : (
                  <Badge variant='secondary'>Đã khóa</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
