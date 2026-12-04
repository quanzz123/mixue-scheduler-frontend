import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { FieldGroup } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import { useAppForm } from '@/lib/form';
import { resetPasswordMutation } from '../api/mutations';
import type { User } from '../api/types';
import { resetPasswordSchema } from '../schemas/user';

interface ResetPasswordDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ResetPasswordDialog({ user, open, onOpenChange }: ResetPasswordDialogProps) {
  const mutation = useMutation(resetPasswordMutation);

  const form = useAppForm({
    defaultValues: { newPassword: '' },
    validators: { onSubmit: resetPasswordSchema },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(
        { id: user.id, values: value },
        {
          onSuccess: () => {
            toast.success(`Đã đặt lại mật khẩu cho ${user.fullName}`);
            form.reset();
            onOpenChange(false);
          },
          onError: (error) => toast.error(error.message || 'Đặt lại mật khẩu thất bại')
        }
      );
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (!next) form.reset();
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Đặt lại mật khẩu</DialogTitle>
          <DialogDescription>
            Nhập mật khẩu mới cho {user.fullName}. Hãy gửi mật khẩu này cho nhân viên qua kênh an
            toàn.
          </DialogDescription>
        </DialogHeader>

        <form
          id='reset-password-form'
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.AppField
              name='newPassword'
              children={(field) => (
                <field.TextField
                  label='Mật khẩu mới'
                  required
                  type='password'
                  autoComplete='new-password'
                  description='Tối thiểu 8 ký tự.'
                />
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button type='button' variant='outline' onClick={() => handleOpenChange(false)}>
            Hủy
          </Button>
          <Button type='submit' form='reset-password-form' disabled={mutation.isPending}>
            {mutation.isPending && <Spinner data-icon='inline-start' />}
            Đặt lại mật khẩu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
