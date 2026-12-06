import { useState } from 'react';
import { useRouteContext } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { deleteStoreMutation } from '../../api/mutations';
import type { Store } from '../../api/types';
import { StoreFormSheet } from '../store-form-sheet';
import { StoreStaffDialog } from '../store-staff-dialog';

export function CellAction({ data }: { data: Store }) {
  const [editOpen, setEditOpen] = useState(false);
  const [staffOpen, setStaffOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { user } = useRouteContext({ from: '/_dashboard' });
  const deleteMutation = useMutation(deleteStoreMutation);

  // Only admins can manage stores and their staff.
  if (user.role !== 'ADMIN') return null;

  return (
    <>
      <AlertModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() =>
          deleteMutation.mutate(data.id, {
            onSuccess: () => {
              toast.success('Đã xóa cửa hàng');
              setDeleteOpen(false);
            },
            onError: (error) => toast.error(error.message || 'Xóa cửa hàng thất bại')
          })
        }
        loading={deleteMutation.isPending}
        title='Xóa cửa hàng?'
        description={`Cửa hàng "${data.name}" sẽ bị xóa. Hành động này không thể hoàn tác.`}
        confirmLabel='Xóa'
      />
      <StoreFormSheet store={data} open={editOpen} onOpenChange={setEditOpen} />
      <StoreStaffDialog store={data} open={staffOpen} onOpenChange={setStaffOpen} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant='ghost' className='h-8 w-8 p-0' />}>
          <span className='sr-only'>Mở menu</span>
          <Icons.ellipsis className='h-4 w-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setStaffOpen(true)}>
            <Icons.teams className='mr-2 h-4 w-4' /> Quản lý nhân viên
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <Icons.edit className='mr-2 h-4 w-4' /> Cập nhật
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDeleteOpen(true)}>
            <Icons.trash className='mr-2 h-4 w-4' /> Xóa
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
