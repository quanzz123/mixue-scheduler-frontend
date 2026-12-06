import { createFileRoute } from '@tanstack/react-router';
import PageContainer from '@/components/layout/page-container';
import AvailabilityListing from '@/features/availabilities/components/availability-listing';

export const Route = createFileRoute('/_dashboard/availabilities')({
  head: () => ({ meta: [{ title: 'Dashboard: Lịch rảnh nhân viên' }] }),
  component: AvailabilitiesPage
});

function AvailabilitiesPage() {
  return (
    <PageContainer
      pageTitle='Quản lý lịch rảnh nhân viên'
      pageDescription='Lịch rảnh theo tuần của nhân viên part-time'
    >
      <AvailabilityListing />
    </PageContainer>
  );
}
