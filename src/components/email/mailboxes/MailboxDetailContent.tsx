'use client';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import { useRouter } from 'next/navigation';
import { Suspense } from 'react';
import MailboxDetailHeader from '@/components/email/mailboxes/MailboxDetailHeader';
import MailboxDetailMetrics from '@/components/email/mailboxes/MailboxDetailMetrics';
import MailboxDetailSkeleton from '@/components/email/mailboxes/MailboxDetailSkeleton';
import MailboxDetailTabs from '@/components/email/mailboxes/MailboxDetailTabs';
import MailboxHealthBanner from '@/components/email/mailboxes/MailboxHealthBanner';
import { useConfirm } from '@/hooks/useConfirm';
import {
  useDeleteMailbox,
  useMailbox,
  useMailboxStatus,
  useUpdateMailbox,
} from '@/hooks/useMailbox';
import { useNotify } from '@/hooks/useNotify';
import { useOrgPath } from '@/hooks/useOrgPath';
import { getApiErrorMessage } from '@/lib/api/client';
import type { toUpdateMailboxInput } from '@/lib/email/mailbox-form-utils';
import { getMailboxErrorMessage } from '@/lib/email/mailbox-error-messages';

interface MailboxDetailContentProps {
  mailboxId: string;
}

function MailboxDetailContentInner({ mailboxId }: MailboxDetailContentProps) {
  const router = useRouter();
  const toOrgPath = useOrgPath();
  const confirm = useConfirm();
  const { notifyError, notifySuccess } = useNotify();
  const { data: mailbox, error, isLoading, refetch } = useMailbox(mailboxId);
  const { updateMailbox, isUpdating } = useUpdateMailbox();
  const { setMailboxStatus, isUpdatingStatus } = useMailboxStatus();
  const { deleteMailbox, isDeleting } = useDeleteMailbox();

  const isSaving = isUpdating || isUpdatingStatus || isDeleting;
  const backHref = toOrgPath('/email/mailboxes');
  const connectionHref = `${toOrgPath(`/email/mailboxes/${mailboxId}`)}?tab=connection`;

  async function handleUpdate(input: ReturnType<typeof toUpdateMailboxInput>) {
    try {
      await updateMailbox(mailboxId, input);
      await refetch();
      notifySuccess('Mailbox updated.');
    } catch (err) {
      notifyError(
        getMailboxErrorMessage(
          getApiErrorMessage(err, 'Failed to update mailbox'),
          'Failed to update mailbox',
        ),
      );
      throw err;
    }
  }

  async function handleDeactivate() {
    if (!mailbox) {
      return;
    }

    const confirmed = await confirm({
      title: 'Deactivate mailbox?',
      description: (
        <>
          Deactivating <strong>{mailbox.displayName}</strong> will stop all campaigns
          from sending through this account.
        </>
      ),
      variant: 'warning',
      confirmLabel: 'Deactivate',
    });

    if (!confirmed) {
      return;
    }

    try {
      await setMailboxStatus(mailbox.id, 'inactive');
      await refetch();
      notifySuccess(`${mailbox.displayName} deactivated.`);
    } catch (err) {
      notifyError(
        getMailboxErrorMessage(
          getApiErrorMessage(err, 'Failed to deactivate mailbox'),
          'Failed to deactivate mailbox',
        ),
      );
    }
  }

  async function handleReactivate() {
    if (!mailbox) {
      return;
    }

    try {
      await setMailboxStatus(mailbox.id, 'active');
      await refetch();
      notifySuccess(`${mailbox.displayName} reactivated.`);
    } catch (err) {
      notifyError(
        getMailboxErrorMessage(
          getApiErrorMessage(err, 'Failed to reactivate mailbox'),
          'Failed to reactivate mailbox',
        ),
      );
    }
  }

  async function handleDelete() {
    if (!mailbox) {
      return;
    }

    const confirmed = await confirm({
      title: 'Delete mailbox?',
      description: (
        <>
          Deleting <strong>{mailbox.displayName}</strong> is permanent and removes
          stored credentials. If this mailbox is assigned to email campaigns, you
          must remove it from those campaigns first.
        </>
      ),
      variant: 'destructive',
      confirmLabel: 'Delete',
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteMailbox(mailbox.id);
      notifySuccess(`${mailbox.displayName} deleted.`);
      router.push(backHref);
    } catch (err) {
      notifyError(
        getMailboxErrorMessage(
          getApiErrorMessage(err, 'Failed to delete mailbox'),
          'Failed to delete mailbox',
        ),
      );
    }
  }

  if (isLoading) {
    return <MailboxDetailSkeleton />;
  }

  if (error) {
    return (
      <Alert severity="error" className="rounded-2xl">
        {getMailboxErrorMessage(error, 'Could not load mailbox.')}
      </Alert>
    );
  }

  if (!mailbox) {
    return (
      <Alert severity="warning" className="rounded-2xl">
        Mailbox not found.
      </Alert>
    );
  }

  return (
    <Stack spacing={3}>
      <MailboxDetailHeader
        mailbox={mailbox}
        isLoading={false}
        isSaving={isSaving}
        backHref={backHref}
        onDeactivate={() => void handleDeactivate()}
        onReactivate={() => void handleReactivate()}
        onDelete={() => void handleDelete()}
      />

      <MailboxHealthBanner
        mailboxes={[mailbox]}
        detailHref={() => connectionHref}
      />

      <MailboxDetailMetrics mailbox={mailbox} isLoading={false} />

      <MailboxDetailTabs
        mailbox={mailbox}
        isSaving={isSaving}
        onUpdate={handleUpdate}
      />
    </Stack>
  );
}

export default function MailboxDetailContent({ mailboxId }: MailboxDetailContentProps) {
  return (
    <Suspense fallback={<MailboxDetailSkeleton />}>
      <MailboxDetailContentInner mailboxId={mailboxId} />
    </Suspense>
  );
}
