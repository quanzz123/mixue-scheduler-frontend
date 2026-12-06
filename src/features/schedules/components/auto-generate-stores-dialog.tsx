import { useState } from 'react';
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
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { StoreOption } from '../api/types';

interface AutoGenerateStoresDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stores: StoreOption[];
  weekLabel: string;
  isPending: boolean;
  onConfirm: (storeIds: string[]) => void;
}

export function AutoGenerateStoresDialog({
  open,
  onOpenChange,
  stores,
  weekLabel,
  isPending,
  onConfirm
}: AutoGenerateStoresDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Tự động xếp lịch nhiều cửa hàng</DialogTitle>
          <DialogDescription>
            Chọn các cửa hàng cần gợi ý xếp lịch cho tuần {weekLabel}. Kết quả chỉ hiển thị bản nháp
            để bạn kiểm tra trước khi lưu.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <StoreSelectorBody
            stores={stores}
            isPending={isPending}
            onClose={() => onOpenChange(false)}
            onConfirm={onConfirm}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function StoreSelectorBody({
  stores,
  isPending,
  onClose,
  onConfirm
}: {
  stores: StoreOption[];
  isPending: boolean;
  onClose: () => void;
  onConfirm: (storeIds: string[]) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() => stores.map((s) => s.id));

  const allSelected = stores.length > 0 && selectedIds.length === stores.length;

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : stores.map((s) => s.id));
  };

  const toggleStore = (storeId: string) => {
    setSelectedIds((prev) =>
      prev.includes(storeId) ? prev.filter((id) => id !== storeId) : [...prev, storeId]
    );
  };

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex items-center justify-between text-xs'>
        <span className='text-muted-foreground'>
          Đã chọn <strong className='text-foreground'>{selectedIds.length}</strong>/{stores.length}{' '}
          cửa hàng
        </span>
        <Button type='button' variant='ghost' size='sm' className='h-7 px-2' onClick={toggleAll}>
          {allSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
        </Button>
      </div>

      <div className='flex max-h-[50vh] flex-col gap-2 overflow-y-auto pr-1'>
        {stores.map((store) => {
          const checked = selectedIds.includes(store.id);
          return (
            <label
              key={store.id}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 transition-colors hover:bg-muted/50',
                checked && 'border-primary/60 bg-primary/5'
              )}
            >
              <div className='flex items-center gap-3'>
                <Checkbox
                  checked={checked}
                  disabled={isPending}
                  onCheckedChange={() => toggleStore(store.id)}
                />
                <span className='text-sm font-medium'>{store.name}</span>
              </div>
              <span className='text-xs text-muted-foreground'>
                Mặc định {store.staffPerShift} người/ca
              </span>
            </label>
          );
        })}
      </div>

      <DialogFooter className='pt-2'>
        <Button type='button' variant='outline' onClick={onClose} disabled={isPending}>
          Hủy
        </Button>
        <Button
          type='button'
          disabled={selectedIds.length === 0 || isPending}
          onClick={() => onConfirm(selectedIds)}
        >
          {isPending ? <Spinner className='mr-1.5 h-4 w-4' /> : null}
          Xếp tự động ({selectedIds.length} cửa hàng)
        </Button>
      </DialogFooter>
    </div>
  );
}
