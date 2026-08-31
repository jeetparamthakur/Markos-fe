import { Suspense } from 'react';
import PlatformTenantDetailContent from '@/components/platform/PlatformTenantDetailContent';
import DetailSkeleton from '@/components/platform/PlatformTenantDetailSkeleton';

interface PlatformTenantPageProps {
  params: Promise<{ id: string }>;
}

export default async function PlatformTenantPage({ params }: PlatformTenantPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PlatformTenantDetailContent tenantId={id} />
    </Suspense>
  );
}
