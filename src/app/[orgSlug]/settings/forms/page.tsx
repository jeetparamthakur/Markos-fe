import { redirect } from 'next/navigation';
import DashboardContent from '@/components/dashboard/DashboardContent';
import OrgFormsSettingsContent from '@/components/settings/forms/OrgFormsSettingsContent';
import { isPlatformOwnerInPlatformContext } from '@/lib/api/types/auth.types';
import { getSession } from '@/lib/auth/session';
import { isServerImpersonatingOrg } from '@/lib/platform/server-view-org';

interface OrgFormsSettingsPageProps {
  params: Promise<{ orgSlug: string }>;
}

export default async function OrgFormsSettingsPage({
  params,
}: OrgFormsSettingsPageProps) {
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
      <OrgFormsSettingsContent />
    </DashboardContent>
  );
}
