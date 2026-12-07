import { noop } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import PageContainer from '@/components/layout/page-container';
import { storesQueryOptions } from '@/features/stores/api/queries';
import { StoreFormSheetTrigger } from '@/features/stores/components/store-form-sheet';
import StoreListingPage from '@/features/stores/components/store-listing';
import { getStoreFiltersFromSearch } from '@/features/stores/components/stores-table/search-params';

export const Route = createFileRoute('/_dashboard/stores')({
  head: () => ({ meta: [{ title: 'Dashboard: Cửa hàng' }] }),
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => {
    // Kick off the fetch without blocking; useSuspenseQuery picks it up.
    void queryClient.query(storesQueryOptions(getStoreFiltersFromSearch(deps))).catch(noop);
  },
  component: StoresPage
});

function StoresPage() {
  const { t } = useTranslation();

  return (
    <PageContainer
      pageTitle={t('routes.stores.title')}
      pageDescription={t('routes.stores.description')}
      pageHeaderAction={<StoreFormSheetTrigger />}
    >
      <StoreListingPage />
    </PageContainer>
  );
}
