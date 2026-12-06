import { createFileRoute } from '@tanstack/react-router';
import KanbanViewPage from '@/features/kanban/components/kanban-view-page';

export const Route = createFileRoute('/_dashboard/kanban')({
  head: () => ({ meta: [{ title: 'Dashboard : Kanban view' }] }),
  component: () => <KanbanViewPage />
});
