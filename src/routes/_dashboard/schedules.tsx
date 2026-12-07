import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import PageContainer from '@/components/layout/page-container';
import ScheduleListing from '@/features/schedules/components/schedule-listing';

export const Route = createFileRoute('/_dashboard/schedules')({
  head: () => ({ meta: [{ title: 'Dashboard: Xếp lịch làm việc' }] }),
  component: SchedulesPage
});

function SchedulesPage() {
  const { t } = useTranslation();

  return (
    <PageContainer
      pageTitle={t('routes.schedules.title')}
      pageDescription={t('routes.schedules.description')}
    >
      <ScheduleListing />
    </PageContainer>
  );
}
