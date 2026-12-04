import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertModal } from '@/components/modal/alert-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { ROLE_LABELS } from '@/lib/roles';
import { syncStoreStaffMutation } from '../api/mutations';
import { assignableUsersQueryOptions, storeStaffQueryOptions } from '../api/queries';
import type { AssignableUser, Store, StoreStaff } from '../api/types';

interface StoreStaffDialogProps {
  store: Store;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StoreStaffDialog({ store, open, onOpenChange }: StoreStaffDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-xl'>
        <DialogHeader>
          <DialogTitle>Nhân viên của {store.name}</DialogTitle>
          <DialogDescription>
            Chọn nhân viên làm việc tại cửa hàng và đánh dấu cửa hàng chính của họ.
          </DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so the selection is re-seeded from fresh data each time. */}
        {open ? <StoreStaffPicker store={store} onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

/** userId → isPrimary, for the users ticked into the store. */
type Selection = Record<string, boolean>;

function StoreStaffPicker({ store, onClose }: { store: Store; onClose: () => void }) {
  const usersQuery = useQuery(assignableUsersQueryOptions());
  const staffQuery = useQuery(storeStaffQueryOptions(store.id));

  if (usersQuery.isPending || staffQuery.isPending) {
    return (
      <div className='flex flex-col gap-2'>
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className='h-12 w-full' />
        ))}
      </div>
    );
  }

  if (usersQuery.isError || staffQuery.isError) {
    const error = usersQuery.error ?? staffQuery.error;
    return (
      <div className='flex flex-col items-start gap-3'>
        <p className='text-sm text-destructive'>
          {error?.message || 'Không thể tải danh sách nhân viên.'}
        </p>
        <Button
          variant='outline'
          onClick={() => {
            void usersQuery.refetch();
            void staffQuery.refetch();
          }}
        >
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <StaffSelection
      storeId={store.id}
      users={usersQuery.data}
      staff={staffQuery.data.items}
      onClose={onClose}
    />
  );
}

interface StaffSelectionProps {
  storeId: string;
  users: AssignableUser[];
  staff: StoreStaff[];
  onClose: () => void;
}

/** Name of another store where the user is already the primary staff, if any. */
function primaryElsewhere(user: AssignableUser, storeId: string) {
  return user.stores?.find((store) => store.isPrimary && store.storeId !== storeId)?.storeName;
}

function StaffSelection({ storeId, users, staff, onClose }: StaffSelectionProps) {
  const mutation = useMutation(syncStoreStaffMutation);
  const [search, setSearch] = useState('');
  // Turning on "primary" for someone who is primary elsewhere waits for confirmation.
  const [pendingPrimary, setPendingPrimary] = useState<AssignableUser | null>(null);
  const [selection, setSelection] = useState<Selection>(() =>
    Object.fromEntries(staff.map((member) => [member.userId, member.isPrimary]))
  );

  // Current staff stay listed (and kept on save) even if they're no longer assignable,
  // e.g. deactivated; otherwise the sync would silently drop them.
  const candidates: AssignableUser[] = [
    ...users,
    ...staff
      .filter((member) => !users.some((user) => user.id === member.userId))
      .map((member) => ({
        id: member.userId,
        fullName: member.fullName,
        phone: member.phone,
        role: member.role,
        isActive: member.isActive
      }))
  ];

  const keyword = search.trim().toLowerCase();
  const visible = keyword
    ? candidates.filter(
        (user) => user.fullName.toLowerCase().includes(keyword) || user.phone.includes(keyword)
      )
    : candidates;

  const selectedCount = Object.keys(selection).length;

  const toggle = (userId: string, checked: boolean) =>
    setSelection((current) => {
      if (checked) return { ...current, [userId]: current[userId] ?? false };
      const { [userId]: _removed, ...rest } = current;
      return rest;
    });

  const setPrimary = (userId: string, isPrimary: boolean) =>
    setSelection((current) => ({ ...current, [userId]: isPrimary }));

  const requestPrimary = (user: AssignableUser, next: boolean) => {
    if (next && primaryElsewhere(user, storeId)) setPendingPrimary(user);
    else setPrimary(user.id, next);
  };

  const save = () =>
    mutation.mutate(
      {
        storeId,
        values: {
          items: Object.entries(selection).map(([userId, isPrimary]) => ({ userId, isPrimary }))
        }
      },
      {
        onSuccess: () => {
          toast.success('Đã cập nhật nhân viên của cửa hàng');
          onClose();
        },
        onError: (error) => toast.error(error.message || 'Cập nhật nhân viên thất bại')
      }
    );

  return (
    <>
      <AlertModal
        isOpen={pendingPrimary !== null}
        onClose={() => setPendingPrimary(null)}
        onConfirm={() => {
          if (pendingPrimary) setPrimary(pendingPrimary.id, true);
          setPendingPrimary(null);
        }}
        loading={false}
        title='Nhân viên đã có quán chính'
        description={`${pendingPrimary?.fullName ?? ''} hiện là nhân viên chính của "${pendingPrimary ? (primaryElsewhere(pendingPrimary, storeId) ?? '') : ''}". Bạn vẫn muốn đặt cửa hàng này làm quán chính?`}
        confirmLabel='Vẫn đặt làm quán chính'
      />
      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder='Tìm theo tên hoặc SĐT...'
        aria-label='Tìm nhân viên'
      />
      <ul className='-mx-1 flex max-h-96 flex-col gap-1 overflow-y-auto px-1'>
        {visible.length === 0 ? (
          <li className='py-8 text-center text-sm text-muted-foreground'>
            Không có nhân viên phù hợp.
          </li>
        ) : (
          visible.map((user) => {
            const checked = user.id in selection;
            return (
              <li
                key={user.id}
                className='flex items-center gap-3 rounded-lg border p-2.5 has-[[data-checked]]:bg-muted/40'
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(next) => toggle(user.id, next)}
                  aria-label={`Chọn ${user.fullName}`}
                />
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{user.fullName}</p>
                  <p className='text-xs text-muted-foreground'>{user.phone}</p>
                  {primaryElsewhere(user, storeId) ? (
                    <p className='text-xs text-amber-600 dark:text-amber-500'>
                      Quán chính hiện tại: {primaryElsewhere(user, storeId)}
                    </p>
                  ) : null}
                </div>
                <Badge variant='outline'>{ROLE_LABELS[user.role]}</Badge>
                <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                  Quán chính
                  <Switch
                    size='sm'
                    checked={selection[user.id] ?? false}
                    disabled={!checked}
                    onCheckedChange={(next) => requestPrimary(user, next)}
                    aria-label={`Quán chính của ${user.fullName}`}
                  />
                </div>
              </li>
            );
          })
        )}
      </ul>
      <DialogFooter className='items-center sm:justify-between'>
        <span className='text-sm text-muted-foreground'>Đã chọn {selectedCount} nhân viên</span>
        <div className='flex gap-2'>
          <Button type='button' variant='outline' onClick={onClose}>
            Hủy
          </Button>
          <Button type='button' onClick={save} disabled={mutation.isPending}>
            {mutation.isPending && <Spinner data-icon='inline-start' />}
            Lưu
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}
