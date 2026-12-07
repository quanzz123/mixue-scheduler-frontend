import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import PageContainer from '@/components/layout/page-container';
import AvailabilityListing from '@/features/availabilities/components/availability-listing';

export const Route = createFileRoute('/_dashboard/availabilities')({
  head: () => ({ meta: [{ title: 'Dashboard: Lịch rảnh nhân viên' }] }),
  component: AvailabilitiesPage
});

function AvailabilitiesPage() {
  const { t } = useTranslation();

  return (
    <PageContainer
      pageTitle={t('routes.availabilities.title')}
      pageDescription={t('routes.availabilities.description')}
    >
      <AvailabilityListing />
    </PageContainer>
  );
}
