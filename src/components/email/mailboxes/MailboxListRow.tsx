'use client';

import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import MailboxDeliverabilityToggle from '@/components/email/mailboxes/MailboxDeliverabilityToggle';
import MailboxProviderAvatar from '@/components/email/mailboxes/MailboxProviderAvatar';
import MailboxStatusSummary from '@/components/email/mailboxes/MailboxStatusSummary';
import {
  getSendProgressColor,
  getSendProgressValue,
  mailboxNeedsAttention,
} from '@/lib/email/mailbox-display';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxListRowProps {
  mailbox: SenderMailbox;
  href: string;
  connectionHref: string;
  isSaving?: boolean;
  onDeliverabilityChange?: (enabled: boolean) => void | Promise<void>;
}

export default function MailboxListRow({
  mailbox,
  href,
  connectionHref,
  isSaving = false,
  onDeliverabilityChange,
}: MailboxListRowProps) {
  const progressColor = getSendProgressColor(
    mailbox.dailySendsUsed,
    mailbox.dailySendLimit,
  );
  const progressValue = getSendProgressValue(
    mailbox.dailySendsUsed,
    mailbox.dailySendLimit,
  );
  const needsAttention = mailboxNeedsAttention(mailbox);
  const hasConnectionError = mailbox.config.syncStatus === 'error';

  return (
    <Box
      className={`mailbox-list-row group grid gap-4 rounded-2xl border border-surface-border bg-surface px-4 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] md:items-center ${
        needsAttention ? 'mailbox-list-row-attention' : ''
      }`}
    >
      <Stack
        component={Link}
        href={href}
        direction="row"
        spacing={1.5}
        sx={{ alignItems: 'center' }}
        className="min-w-0 no-underline text-inherit"
      >
        <MailboxProviderAvatar provider={mailbox.provider} size="md" />
        <Stack spacing={0.25} className="min-w-0 flex-1">
          <Typography variant="subtitle2" className="truncate font-bold">
            {mailbox.displayName}
          </Typography>
          <Typography variant="body2" color="text.secondary" className="truncate">
            {mailbox.email}
          </Typography>
        </Stack>
      </Stack>

      <Box component={Link} href={href} className="min-w-0 no-underline text-inherit">
        <MailboxStatusSummary mailbox={mailbox} />
      </Box>

      <Box component={Link} href={href} className="min-w-0 no-underline text-inherit">
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          className="mb-1"
        >
          <Typography variant="caption" color="text.secondary" className="md:hidden">
            Daily sends
          </Typography>
          <Typography variant="caption" className="font-semibold tabular-nums">
            {mailbox.dailySendsUsed} / {mailbox.dailySendLimit}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={progressValue}
          color={progressColor}
          className="h-1.5 rounded-full"
        />
      </Box>

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }} className="justify-end">
        {onDeliverabilityChange ? (
          <MailboxDeliverabilityToggle
            mailbox={mailbox}
            disabled={isSaving}
            compact
            onChange={onDeliverabilityChange}
          />
        ) : null}
        {hasConnectionError ? (
          <Button
            component={Link}
            href={connectionHref}
            size="small"
            variant="contained"
            className="shrink-0 rounded-xl normal-case"
          >
            Fix connection
          </Button>
        ) : (
          <Button
            component={Link}
            href={href}
            size="small"
            variant="text"
            endIcon={<ChevronRightOutlinedIcon />}
            className="hidden shrink-0 rounded-xl normal-case md:inline-flex"
          >
            Open
          </Button>
        )}
      </Stack>
    </Box>
  );
}
