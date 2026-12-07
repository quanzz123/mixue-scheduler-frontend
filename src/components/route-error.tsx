import { useEffect, useTransition } from 'react';
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';

/**
 * Default error UI for routes below the root. Renders inside the dashboard
 * layout (sidebar and header stay usable) with retry and home actions.
 */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const retry = () => {
    startTransition(async () => {
      await router.invalidate();
      reset();
    });
  };

  return (
    <div className='flex min-h-[60vh] flex-col items-center justify-center p-4 text-center md:px-6'>
      <div className='mb-4 flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
        <Icons.alertCircle className='size-7' aria-hidden='true' />
      </div>
      <h2 className='text-2xl font-bold tracking-tight'>{t('errors.title')}</h2>
      <p className='mt-2 max-w-md text-sm text-muted-foreground'>{t('errors.description')}</p>
      <div className='mt-6 flex flex-wrap justify-center gap-2'>
        <Button onClick={retry} disabled={isPending}>
          {isPending ? (
            <>
              <Icons.spinner className='mr-2 size-4 animate-spin' aria-hidden='true' />
              {t('actions.retrying')}
            </>
          ) : (
            t('actions.retry')
          )}
        </Button>
        <Button variant='outline' onClick={() => void router.navigate({ to: '/' })}>
          {t('actions.home')}
        </Button>
      </div>
      <span role='status' aria-live='polite' className='sr-only'>
        {isPending ? t('actions.retrying') : ''}
      </span>
    </div>
  );
}
