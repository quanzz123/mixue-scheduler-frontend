import { useState } from 'react';
import { useRouteContext } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { useAppForm } from '@/lib/form';
import { createStoreMutation, updateStoreMutation } from '../api/mutations';
import type { Store } from '../api/types';
import { storeFormSchema, type StoreFormValues } from '../schemas/store';

interface StoreFormSheetProps {
  /** Set to edit this store; omit to create a new one. */
  store?: Store;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StoreFormSheet({ store, open, onOpenChange }: StoreFormSheetProps) {
  const { t } = useTranslation();
  const isEdit = !!store;
  const createMutation = useMutation(createStoreMutation);
  const updateMutation = useMutation(updateStoreMutation);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useAppForm({
    defaultValues: {
      name: store?.name ?? '',
      address: store?.address ?? '',
      staffPerShift: store?.staffPerShift ?? 2
    } as StoreFormValues,
    validators: { onSubmit: storeFormSchema },
    onSubmit: async ({ value }) => {
      // Per-call callbacks run in addition to the shared `onSuccess` in
      // mutationOptions, which invalidates the store list. The backend answers 409
      // with "Tên cửa hàng đã tồn tại" and similar messages.
      if (isEdit) {
        await updateMutation.mutateAsync(
          { id: store.id, values: value },
          {
            onSuccess: () => {
              toast.success(t('stores.toasts.updated'));
              onOpenChange(false);
            },
            onError: (error) => toast.error(error.message || t('stores.toasts.updateError'))
          }
        );
      } else {
        await createMutation.mutateAsync(value, {
          onSuccess: () => {
            toast.success(t('stores.toasts.created'));
            form.reset();
            onOpenChange(false);
          },
          onError: (error) => toast.error(error.message || t('stores.toasts.createError'))
        });
      }
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (!next) form.reset();
    onOpenChange(next);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>{isEdit ? t('stores.editStore') : t('stores.addStore')}</SheetTitle>
          <SheetDescription>
            {isEdit ? t('stores.editDescription') : t('stores.addDescription')}
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-auto'>
          <form
            id='store-form-sheet'
            className='space-y-4 p-4'
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.AppField
                name='name'
                children={(field) => (
                  <field.TextField
                    label={t('stores.fields.name')}
                    required
                    placeholder={t('stores.fields.namePlaceholder')}
                  />
                )}
              />
              <form.AppField
                name='address'
                children={(field) => (
                  <field.TextField
                    label={t('stores.fields.address')}
                    required
                    placeholder={t('stores.fields.addressPlaceholder')}
                  />
                )}
              />
              <form.AppField
                name='staffPerShift'
                children={(field) => (
                  <field.TextField
                    label={t('stores.fields.staffPerShift')}
                    required
                    type='number'
                    min={1}
                    max={20}
                    description='Số nhân sự cần có trong mỗi ca (1–20).'
                  />
                )}
              />
            </FieldGroup>
          </form>
        </div>

        <SheetFooter>
          <Button type='button' variant='outline' onClick={() => handleOpenChange(false)}>
            {t('actions.cancel')}
          </Button>
          <Button type='submit' form='store-form-sheet' disabled={isPending}>
            {isPending ? (
              <Spinner data-icon='inline-start' />
            ) : (
              <Icons.check data-icon='inline-start' />
            )}
            {isEdit ? t('actions.edit') : t('actions.save')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function StoreFormSheetTrigger() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { user } = useRouteContext({ from: '/_dashboard' });

  // Only admins can create stores.
  if (user.role !== 'ADMIN') return null;

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='mr-2 h-4 w-4' /> {t('stores.addStore')}
      </Button>
      <StoreFormSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
