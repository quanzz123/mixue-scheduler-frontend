import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import { NotFound } from '@/components/not-found';
import { RouteError } from '@/components/route-error';
import { routeTree } from './routeTree.gen';

function isUnauthorizedError(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const err = error as { status?: number; message?: string };
  if (err.status === 401) return true;
  const msg = (err.message ?? '').toLowerCase();
  return msg.includes('unauthorized') || msg.includes('phiên đăng nhập đã hết hạn');
}

export function getRouter() {
  let isRedirectingToSignIn = false;
  let navigateToSignIn: (() => void) | undefined;

  const handleAuthError = (error: unknown) => {
    if (
      typeof window === 'undefined' ||
      isRedirectingToSignIn ||
      !isUnauthorizedError(error) ||
      window.location.pathname.startsWith('/auth/sign-in')
    ) {
      return;
    }

    isRedirectingToSignIn = true;
    queryClient.clear();
    navigateToSignIn?.();
  };

  // A fresh QueryClient per router (i.e. per server request). A module-level
  // client would share one visitor's cached data with every other visitor.
  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleAuthError }),
    mutationCache: new MutationCache({ onError: handleAuthError }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000
      }
    }
  });

  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    context: { queryClient },
    defaultPendingComponent: () => (
      <div className='flex min-h-[50dvh] flex-1 items-center justify-center'>
        <div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent' />
      </div>
    ),
    defaultNotFoundComponent: () => <NotFound />,
    defaultErrorComponent: RouteError
  });

  // Provides QueryClientProvider and handles dehydration/hydration + streaming.
  navigateToSignIn = () => {
    void router.navigate({
      to: '/auth/sign-in',
      search: { redirect: window.location.pathname + window.location.search }
    });
  };
  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
