import { createFileRoute } from '@tanstack/react-router';
import PageContainer from '@/components/layout/page-container';
import ScheduleListing from '@/features/schedules/components/schedule-listing';

export const Route = createFileRoute('/_dashboard/schedules')({
  head: () => ({ meta: [{ title: 'Dashboard: Xếp lịch làm việc' }] }),
  component: SchedulesPage
});

function SchedulesPage() {
  return (
    <PageContainer
      pageTitle='Xếp lịch làm việc nhiều cửa hàng'
      pageDescription='Sắp xếp, kiểm tra định mức và công bố lịch làm việc theo tuần'
    >
      <ScheduleListing />
    </PageContainer>
  );
}
