import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { Spinner } from '@/components/ui/spinner';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Icons } from '@/components/icons';
import { useMutation } from '@tanstack/react-query';
import { createUserMutation, updateUserMutation } from '../api/mutations';
import type { User } from '../api/types';
import { toast } from 'sonner';
import { createUserSchema, updateUserSchema, type UserFormValues } from '../schemas/user';
import { ROLE_OPTIONS } from './users-table/options';

interface UserFormSheetProps {
  user?: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserFormSheet({ user, open, onOpenChange }: UserFormSheetProps) {
  const isEdit = !!user;

  // Per-call callbacks (passed to `mutateAsync`) run in addition to the shared
  // `onSuccess` in mutationOptions, which invalidates the user list.
  const createMutation = useMutation(createUserMutation);
  const updateMutation = useMutation(updateUserMutation);

  const form = useAppForm({
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      role: user?.role ?? 'PART_TIME',
      maxHoursPerWeek: user?.maxHoursPerWeek ?? undefined,
      password: ''
    } as UserFormValues,
    validators: {
      // Editing has no password field, so validate with the update schema (the
      // cast only satisfies the form's value type; `password` is stripped below).
      onSubmit: isEdit ? (updateUserSchema as unknown as typeof createUserSchema) : createUserSchema
    },
    onSubmit: async ({ value }) => {
      if (isEdit) {
        // PATCH rejects unknown fields, so the password is never sent on update.
        const { password: _password, ...values } = value;
        await updateMutation.mutateAsync(
          { id: user.id, values },
          {
            onSuccess: () => {
              toast.success('Đã cập nhật nhân viên');
              onOpenChange(false);
            },
            onError: (error) => toast.error(error.message || 'Cập nhật thất bại')
          }
        );
      } else {
        await createMutation.mutateAsync(value, {
          onSuccess: () => {
            toast.success('Đã tạo nhân viên');
            onOpenChange(false);
            form.reset();
          },
          onError: (error) => toast.error(error.message || 'Tạo nhân viên thất bại')
        });
      }
    }
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    form.reset({
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      role: user?.role ?? 'PART_TIME',
      maxHoursPerWeek: user?.maxHoursPerWeek ?? undefined,
      password: ''
    } as UserFormValues);
  }, [open, user, form]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>{isEdit ? 'Sửa nhân viên' : 'Thêm nhân viên'}</SheetTitle>
          <SheetDescription>
            {isEdit ? 'Cập nhật thông tin nhân viên.' : 'Nhập thông tin để tạo nhân viên mới.'}
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-auto'>
          <form
            id='user-form-sheet'
            className='space-y-4 p-4 md:p-4'
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.AppField
                name='fullName'
                children={(field) => (
                  <field.TextField label='Họ và tên' required placeholder='Nguyễn Văn A' />
                )}
              />

              <form.AppField
                name='phone'
                children={(field) => (
                  <field.TextField
                    label='Số điện thoại'
                    required
                    type='tel'
                    placeholder='0900000001'
                  />
                )}
              />

              {!isEdit && (
                <form.AppField
                  name='password'
                  children={(field) => (
                    <field.TextField
                      label='Mật khẩu'
                      required
                      type='password'
                      autoComplete='new-password'
                      description='Tối thiểu 8 ký tự.'
                    />
                  )}
                />
              )}

              <form.AppField
                name='role'
                children={(field) => (
                  <field.SelectField
                    label='Vai trò'
                    required
                    options={ROLE_OPTIONS}
                    placeholder='Chọn vai trò'
                  />
                )}
              />

              <form.AppField
                name='maxHoursPerWeek'
                children={(field) => (
                  <field.TextField
                    label='Số giờ tối đa / tuần'
                    type='number'
                    min={4}
                    max={168}
                    placeholder='24'
                    description='Part-time: 20–24h, Trưởng ca: 48h (4–168h).'
                  />
                )}
              />
            </FieldGroup>
          </form>
        </div>

        <SheetFooter>
          <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button type='submit' form='user-form-sheet' disabled={isPending}>
            {isPending ? (
              <Spinner data-icon='inline-start' />
            ) : (
              <Icons.check data-icon='inline-start' />
            )}
            {isEdit ? 'Cập nhật' : 'Tạo mới'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function UserFormSheetTrigger() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='mr-2 h-4 w-4' /> Thêm nhân viên
      </Button>
      <UserFormSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
