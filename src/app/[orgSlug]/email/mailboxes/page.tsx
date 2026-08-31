import { Suspense } from 'react';
import EmailHubShell from '@/components/email/EmailHubShell';
import MailboxesContent from '@/components/email/mailboxes/MailboxesContent';

function MailboxesFallback() {
  return null;
}

export default function MailboxesPage() {
  return (
    <EmailHubShell>
      <Suspense fallback={<MailboxesFallback />}>
        <MailboxesContent />
      </Suspense>
    </EmailHubShell>
  );
}
