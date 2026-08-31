import { Suspense } from 'react';
import EmailHubShell from '@/components/email/EmailHubShell';
import MailboxDetailContent from '@/components/email/mailboxes/MailboxDetailContent';
import MailboxDetailSkeleton from '@/components/email/mailboxes/MailboxDetailSkeleton';

interface MailboxDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function MailboxDetailPage({ params }: MailboxDetailPageProps) {
  const { id } = await params;

  return (
    <EmailHubShell hideHeader>
      <Suspense fallback={<MailboxDetailSkeleton />}>
        <MailboxDetailContent mailboxId={id} />
      </Suspense>
    </EmailHubShell>
  );
}
