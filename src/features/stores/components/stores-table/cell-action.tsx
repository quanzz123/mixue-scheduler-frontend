import { useState } from 'react';
import { useRouteContext } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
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
              toast.success(t('stores.toasts.deleted'));
              setDeleteOpen(false);
            },
            onError: (error) => toast.error(error.message || t('stores.toasts.deleteError'))
          })
        }
        loading={deleteMutation.isPending}
        title={t('stores.actions.deleteTitle')}
        description={t('stores.actions.deleteDesc', { name: data.name })}
        confirmLabel={t('actions.delete')}
      />
      <StoreFormSheet store={data} open={editOpen} onOpenChange={setEditOpen} />
      <StoreStaffDialog store={data} open={staffOpen} onOpenChange={setStaffOpen} />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant='ghost' className='h-8 w-8 p-0' />}>
          <span className='sr-only'>{t('actions.openMenu')}</span>
          <Icons.ellipsis className='h-4 w-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>{t('actions.menuTitle')}</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setStaffOpen(true)}>
            <Icons.teams className='mr-2 h-4 w-4' /> {t('stores.actions.manageStaff')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <Icons.edit className='mr-2 h-4 w-4' /> {t('actions.edit')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDeleteOpen(true)}>
            <Icons.trash className='mr-2 h-4 w-4' /> {t('actions.delete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
