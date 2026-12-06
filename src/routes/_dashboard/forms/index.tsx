import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_dashboard/forms/')({
  beforeLoad: () => {
    throw redirect({ to: '/forms/basic' });
  }
});
