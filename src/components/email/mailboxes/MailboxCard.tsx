'use client';

import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import MailboxDeliverabilityToggle from '@/components/email/mailboxes/MailboxDeliverabilityToggle';
import MailboxProviderAvatar from '@/components/email/mailboxes/MailboxProviderAvatar';
import MailboxStatusSummary from '@/components/email/mailboxes/MailboxStatusSummary';
import {
  formatRelativeTimestamp,
  getSendProgressColor,
  getSendProgressValue,
  mailboxNeedsAttention,
} from '@/lib/email/mailbox-display';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxCardProps {
  mailbox: SenderMailbox;
  href: string;
  connectionHref: string;
  isSaving?: boolean;
  onDeliverabilityChange?: (enabled: boolean) => void | Promise<void>;
}

export default function MailboxCard({
  mailbox,
  href,
  connectionHref,
  isSaving = false,
  onDeliverabilityChange,
}: MailboxCardProps) {
  const progressColor = getSendProgressColor(
    mailbox.dailySendsUsed,
    mailbox.dailySendLimit,
  );
  const progressValue = getSendProgressValue(
    mailbox.dailySendsUsed,
    mailbox.dailySendLimit,
  );
  const remainingSends = Math.max(mailbox.dailySendLimit - mailbox.dailySendsUsed, 0);
  const needsAttention = mailboxNeedsAttention(mailbox);
  const hasConnectionError = mailbox.config.syncStatus === 'error';

  return (
    <Card
      className={`mailbox-card h-full rounded-2xl border shadow-none hover:-translate-y-0.5 hover:shadow-md ${
        needsAttention
          ? 'border-amber-300/80 bg-amber-50/30 dark:border-amber-500/30 dark:bg-amber-950/10'
          : 'border-surface-border'
      }`}
    >
      <CardContent className="flex h-full flex-col p-5">
        <Stack
          component={Link}
          href={href}
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
          className="min-w-0 no-underline text-inherit"
        >
          <Stack direction="row" spacing={1.5} className="min-w-0 flex-1">
            <MailboxProviderAvatar provider={mailbox.provider} size="md" />
            <Box className="min-w-0 flex-1">
              <Typography variant="subtitle1" className="truncate font-bold">
                {mailbox.displayName}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                className="mt-0.5 truncate"
              >
                {mailbox.email}
              </Typography>
            </Box>
          </Stack>
          <ChevronRightOutlinedIcon className="mt-1 shrink-0 text-muted-foreground" />
        </Stack>

        <Box component={Link} href={href} className="mt-4 block no-underline text-inherit">
          <MailboxStatusSummary mailbox={mailbox} />
        </Box>

        <Box component={Link} href={href} className="mailbox-capacity-panel block no-underline text-inherit">
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
            className="mb-1.5"
          >
            <Typography variant="body2" color="text.secondary">
              Daily sends
            </Typography>
            <Typography variant="body2" className="font-semibold tabular-nums">
              {mailbox.dailySendsUsed} / {mailbox.dailySendLimit}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={progressValue}
            color={progressColor}
            className="h-2 rounded-full"
          />
          <Typography variant="caption" color="text.secondary" className="mt-1.5 block">
            {remainingSends.toLocaleString()} sends remaining today
          </Typography>
        </Box>

        {onDeliverabilityChange ? (
          <Box className="mt-4">
            <MailboxDeliverabilityToggle
              mailbox={mailbox}
              disabled={isSaving}
              onChange={onDeliverabilityChange}
            />
          </Box>
        ) : null}

        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          className="mt-auto pt-4"
        >
          <Typography variant="caption" color="text.secondary" className="truncate">
            From {mailbox.fromName}
            {mailbox.config.lastSyncedAt
              ? ` · Synced ${formatRelativeTimestamp(mailbox.config.lastSyncedAt)}`
              : ''}
          </Typography>
        </Stack>

        {hasConnectionError ? (
          <Button
            component={Link}
            href={connectionHref}
            size="small"
            variant="contained"
            fullWidth
            className="mt-4 rounded-xl normal-case"
          >
            Fix connection
          </Button>
        ) : (
          <CardActionArea
            component={Link}
            href={href}
            className="mt-4 rounded-xl border border-surface-border py-2 text-center"
          >
            <Typography variant="body2" className="font-semibold text-primary">
              View details
            </Typography>
          </CardActionArea>
        )}
      </CardContent>
    </Card>
  );
}
