import { Suspense } from 'react';
import { StoresTable, StoresTableSkeleton } from './stores-table';

export default function StoreListingPage() {
  return (
    <Suspense fallback={<StoresTableSkeleton />}>
      <StoresTable />
    </Suspense>
  );
}
