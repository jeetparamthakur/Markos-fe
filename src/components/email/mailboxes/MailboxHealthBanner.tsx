'use client';

import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { mailboxNeedsAttention } from '@/lib/email/mailbox-display';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxHealthBannerProps {
  mailboxes: SenderMailbox[];
  detailHref?: (mailboxId: string) => string;
}

export default function MailboxHealthBanner({
  mailboxes,
  detailHref,
}: MailboxHealthBannerProps) {
  const errorMailboxes = mailboxes.filter(
    (mailbox) => mailbox.config.syncStatus === 'error',
  );
  const atCapacityMailboxes = mailboxes.filter(
    (mailbox) =>
      mailbox.status === 'active' &&
      mailbox.dailySendLimit > 0 &&
      mailbox.dailySendsUsed >= mailbox.dailySendLimit,
  );

  if (errorMailboxes.length === 0 && atCapacityMailboxes.length === 0) {
    return null;
  }

  const attentionCount = mailboxes.filter(mailboxNeedsAttention).length;

  return (
    <Alert
      severity={errorMailboxes.length > 0 ? 'error' : 'warning'}
      icon={
        errorMailboxes.length > 0 ? (
          <ErrorOutlineOutlinedIcon fontSize="inherit" />
        ) : (
          <WarningAmberOutlinedIcon fontSize="inherit" />
        )
      }
      className="mailbox-health-banner"
    >
      <Stack spacing={1.5}>
        <Typography variant="body2" className="font-semibold">
          {attentionCount} mailbox{attentionCount === 1 ? '' : 'es'} need attention
        </Typography>

        {errorMailboxes.length > 0 ? (
          <Stack spacing={1}>
            {errorMailboxes.slice(0, 3).map((mailbox) => (
              <Stack
                key={mailbox.id}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
                className="rounded-xl bg-background/40 px-3 py-2"
              >
                <Typography variant="body2">
                  <strong>{mailbox.displayName}</strong> — connection failed
                </Typography>
                {detailHref ? (
                  <Button
                    component={Link}
                    href={`${detailHref(mailbox.id)}?tab=connection`}
                    size="small"
                    variant="outlined"
                    className="shrink-0 rounded-xl normal-case"
                  >
                    Fix connection
                  </Button>
                ) : null}
              </Stack>
            ))}
          </Stack>
        ) : null}

        {atCapacityMailboxes.length > 0 ? (
          <Typography variant="body2" color="text.secondary">
            {atCapacityMailboxes.length} active mailbox
            {atCapacityMailboxes.length === 1 ? '' : 'es'} reached today&apos;s send limit.
          </Typography>
        ) : null}
      </Stack>
    </Alert>
  );
}
