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
import { deleteUserMutation, setUserActiveMutation } from '../../api/mutations';
import type { User } from '../../api/types';
import { Icons } from '@/components/icons';
import { useState } from 'react';
import { useRouteContext } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ResetPasswordDialog } from '../reset-password-dialog';
import { UserFormSheet } from '../user-form-sheet';

interface CellActionProps {
  data: User;
}

export function CellAction({ data }: CellActionProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activeOpen, setActiveOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const { user: currentUser } = useRouteContext({ from: '/_dashboard' });
  // The backend refuses to let an admin lock their own account.
  const isSelf = currentUser.id === data.id;

  const deleteMutation = useMutation(deleteUserMutation);
  const activeMutation = useMutation(setUserActiveMutation);

  const toggleActive = () =>
    activeMutation.mutate(
      { id: data.id, active: !data.isActive },
      {
        onSuccess: () => {
          toast.success(data.isActive ? 'Đã khóa tài khoản' : 'Đã kích hoạt tài khoản');
          setActiveOpen(false);
        },
        onError: (error) => toast.error(error.message || 'Thao tác thất bại')
      }
    );

  return (
    <>
      <AlertModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() =>
          deleteMutation.mutate(data.id, {
            onSuccess: () => {
              toast.success('Đã xóa nhân viên');
              setDeleteOpen(false);
            },
            onError: (error) => {
              toast.error(error.message || 'Xóa nhân viên thất bại');
            }
          })
        }
        loading={deleteMutation.isPending}
      />
      <AlertModal
        isOpen={activeOpen}
        onClose={() => setActiveOpen(false)}
        onConfirm={toggleActive}
        loading={activeMutation.isPending}
        title={data.isActive ? 'Khóa tài khoản?' : 'Kích hoạt tài khoản?'}
        description={
          data.isActive
            ? `${data.fullName} sẽ không thể đăng nhập cho đến khi được kích hoạt lại.`
            : `${data.fullName} sẽ có thể đăng nhập trở lại.`
        }
        confirmLabel={data.isActive ? 'Khóa' : 'Kích hoạt'}
      />
      <ResetPasswordDialog
        key={`reset-${data.id}`}
        user={data}
        open={resetOpen}
        onOpenChange={setResetOpen}
      />
      <UserFormSheet
        key={`edit-${data.id}`}
        user={data}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant='ghost' className='h-8 w-8 p-0' />}>
          <span className='sr-only'>Open menu</span>
          <Icons.ellipsis className='h-4 w-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <Icons.edit className='mr-2 h-4 w-4' /> Cập nhật
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setResetOpen(true)}>
            <Icons.lock className='mr-2 h-4 w-4' /> Đặt lại mật khẩu
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setActiveOpen(true)} disabled={isSelf && data.isActive}>
            <Icons.check className='mr-2 h-4 w-4' />{' '}
            {data.isActive ? 'Khóa tài khoản' : 'Kích hoạt'}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDeleteOpen(true)}>
            <Icons.trash className='mr-2 h-4 w-4' /> Xóa
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
