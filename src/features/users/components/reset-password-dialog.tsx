import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  const mutation = useMutation(resetPasswordMutation);

  const form = useAppForm({
    defaultValues: { newPassword: '' },
    validators: { onSubmit: resetPasswordSchema },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(
        { id: user.id, values: value },
        {
          onSuccess: () => {
            toast.success(t('users.resetPassword.success', { name: user.fullName }));
            form.reset();
            onOpenChange(false);
          },
          onError: (error) => toast.error(error.message || t('users.resetPassword.error'))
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
          <DialogTitle>{t('users.resetPassword.title')}</DialogTitle>
          <DialogDescription>
            {t('users.resetPassword.description', { name: user.fullName })}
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
                  label={t('users.resetPassword.newPassword')}
                  required
                  type='password'
                  autoComplete='new-password'
                  description={t('users.fields.passwordDesc')}
                />
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button type='button' variant='outline' onClick={() => handleOpenChange(false)}>
            {t('actions.cancel')}
          </Button>
          <Button type='submit' form='reset-password-form' disabled={mutation.isPending}>
            {mutation.isPending && <Spinner data-icon='inline-start' />}
            {t('users.actions.resetPassword')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
