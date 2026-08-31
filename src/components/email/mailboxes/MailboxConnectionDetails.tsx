'use client';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  formatRelativeTimestamp,
  formatSyncStatusLabel,
} from '@/lib/email/mailbox-display';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

const syncStatusColor: Record<
  SenderMailbox['config']['syncStatus'],
  'success' | 'warning' | 'error'
> = {
  connected: 'success',
  pending: 'warning',
  error: 'error',
};

interface MailboxConnectionDetailsProps {
  mailbox: SenderMailbox;
}

export default function MailboxConnectionDetails({
  mailbox,
}: MailboxConnectionDetailsProps) {
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary" className="w-32">
          Sync status
        </Typography>
        <Chip
          label={formatSyncStatusLabel(mailbox.config.syncStatus)}
          size="small"
          color={syncStatusColor[mailbox.config.syncStatus]}
          className="rounded-lg"
        />
      </Stack>

      <Stack direction="row" spacing={1}>
        <Typography variant="body2" color="text.secondary" className="w-32 shrink-0">
          Last synced
        </Typography>
        <Stack spacing={0.25}>
          <Typography variant="body2">
            {mailbox.config.lastSyncedAt
              ? new Date(mailbox.config.lastSyncedAt).toLocaleString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Never'}
          </Typography>
          {mailbox.config.lastSyncedAt ? (
            <Typography variant="caption" color="text.secondary">
              {formatRelativeTimestamp(mailbox.config.lastSyncedAt)}
            </Typography>
          ) : null}
        </Stack>
      </Stack>

      {mailbox.config.providerLabel ? (
        <Stack direction="row" spacing={1}>
          <Typography variant="body2" color="text.secondary" className="w-32 shrink-0">
            Connection
          </Typography>
          <Typography variant="body2">{mailbox.config.providerLabel}</Typography>
        </Stack>
      ) : null}

      {mailbox.config.smtpHost ? (
        <Stack direction="row" spacing={1}>
          <Typography variant="body2" color="text.secondary" className="w-32 shrink-0">
            SMTP host
          </Typography>
          <Typography variant="body2" className="font-mono">
            {mailbox.config.smtpHost}
          </Typography>
        </Stack>
      ) : null}

      {mailbox.config.smtpPort !== undefined ? (
        <Stack direction="row" spacing={1}>
          <Typography variant="body2" color="text.secondary" className="w-32 shrink-0">
            SMTP port
          </Typography>
          <Typography variant="body2" className="font-mono">
            {mailbox.config.smtpPort}
          </Typography>
        </Stack>
      ) : null}

      {mailbox.config.smtpUser ? (
        <Stack direction="row" spacing={1}>
          <Typography variant="body2" color="text.secondary" className="w-32 shrink-0">
            SMTP user
          </Typography>
          <Typography variant="body2" className="font-mono">
            {mailbox.config.smtpUser}
          </Typography>
        </Stack>
      ) : null}

      {mailbox.config.smtpSecure !== undefined ? (
        <Stack direction="row" spacing={1}>
          <Typography variant="body2" color="text.secondary" className="w-32 shrink-0">
            TLS/SSL
          </Typography>
          <Typography variant="body2">
            {mailbox.config.smtpSecure ? 'Enabled' : 'Disabled'}
          </Typography>
        </Stack>
      ) : null}

      {mailbox.config.apiKeyMasked ? (
        <Stack direction="row" spacing={1}>
          <Typography variant="body2" color="text.secondary" className="w-32 shrink-0">
            API key
          </Typography>
          <Typography variant="body2" className="font-mono">
            {mailbox.config.apiKeyMasked}
          </Typography>
        </Stack>
      ) : null}
    </Stack>
  );
}
