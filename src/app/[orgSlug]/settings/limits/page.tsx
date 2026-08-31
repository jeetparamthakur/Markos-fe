import { redirect } from 'next/navigation';
import DashboardContent from '@/components/dashboard/DashboardContent';
import OrgModuleLimitsContent from '@/components/settings/limits/OrgModuleLimitsContent';
import { isPlatformOwnerInPlatformContext } from '@/lib/api/types/auth.types';
import { getSession } from '@/lib/auth/session';
import { isServerImpersonatingOrg } from '@/lib/platform/server-view-org';

interface OrgModuleLimitsPageProps {
  params: Promise<{ orgSlug: string }>;
}

export default async function OrgModuleLimitsPage({
  params,
}: OrgModuleLimitsPageProps) {
  const { orgSlug } = await params;
  const [session, isImpersonating] = await Promise.all([
    getSession(),
    isServerImpersonatingOrg(),
  ]);

  if (!isPlatformOwnerInPlatformContext(session, isImpersonating)) {
    redirect(`/${orgSlug}/settings`);
  }

  return (
    <DashboardContent>
      <OrgModuleLimitsContent />
    </DashboardContent>
  );
}
