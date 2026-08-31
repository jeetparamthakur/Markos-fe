import { redirect } from 'next/navigation';
import DashboardContent from '@/components/dashboard/DashboardContent';
import OrgFormEditorContent from '@/components/settings/forms/OrgFormEditorContent';
import { isPlatformOwnerInPlatformContext } from '@/lib/api/types/auth.types';
import { getSession } from '@/lib/auth/session';
import { isServerImpersonatingOrg } from '@/lib/platform/server-view-org';

interface OrgFormEditorPageProps {
  params: Promise<{ orgSlug: string; formKey: string }>;
}

export default async function OrgFormEditorPage({ params }: OrgFormEditorPageProps) {
  const { orgSlug, formKey } = await params;
  const [session, isImpersonating] = await Promise.all([
    getSession(),
    isServerImpersonatingOrg(),
  ]);

  if (!isPlatformOwnerInPlatformContext(session, isImpersonating)) {
    redirect(`/${orgSlug}/settings`);
  }

  return (
    <DashboardContent>
      <OrgFormEditorContent formKey={decodeURIComponent(formKey)} />
    </DashboardContent>
  );
}
