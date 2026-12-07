import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { authKeys } from '../api/queries';
import { signIn, signInSchema } from '../api/service';
import type { AuthResult } from '../api/types';
import { safeRedirectPath } from '../utils';

/** Stores the signed-in user and continues to the page the guard redirected from. */
function useCompleteAuth() {
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { redirect } = useSearch({ from: '/auth' });
  const [error, setError] = useState<string | null>(null);

  const run = async (submit: () => Promise<AuthResult>) => {
    setError(null);
    try {
      const result = await submit();
      if (result.error) {
        setError(result.error);
        return;
      }
      // Seed the cache the root beforeLoad reads, so the dashboard guard passes.
      queryClient.setQueryData(authKeys.user, result.user);
      await router.navigate({ href: safeRedirectPath(redirect) });
    } catch {
      setError(t('auth.networkError'));
    }
  };

  return { error, run };
}

function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role='alert' className='text-sm text-destructive'>
      {message}
    </p>
  );
}

export function SignInForm() {
  const { t } = useTranslation();
  const signInFn = useServerFn(signIn);
  const { error, run } = useCompleteAuth();

  const form = useAppForm({
    defaultValues: { phone: '', password: '' },
    validators: { onSubmit: signInSchema },
    onSubmit: ({ value }) => run(() => signInFn({ data: value }))
  });

  return (
    <form
      noValidate
      className='w-full space-y-4'
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.AppField
          name='phone'
          children={(field) => (
            <field.TextField label={t('auth.phone')} type='tel' autoComplete='username' />
          )}
        />
        <form.AppField
          name='password'
          children={(field) => (
            <field.TextField
              label={t('auth.password')}
              type='password'
              autoComplete='current-password'
            />
          )}
        />
      </FieldGroup>
      <FormError message={error} />
      <form.AppForm>
        <form.SubmitButton className='w-full'>{t('auth.submit')}</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}
