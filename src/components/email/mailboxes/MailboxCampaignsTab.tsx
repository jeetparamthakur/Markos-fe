'use client';

import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useMemo } from 'react';
import { useEmailCampaigns } from '@/hooks/useEmailCampaigns';
import { useOrgPath } from '@/hooks/useOrgPath';
import {
  formatDetailDate,
  formatStatusLabel,
  STATUS_COLORS,
} from '@/lib/email/campaigns/detail-utils';
import { getCampaignSubject } from '@/lib/email/campaigns/stats';
import type { EmailCampaign } from '@/lib/email/campaigns/types';
import {
  countMailboxCampaignsByStatus,
  getMailboxCampaignSender,
  getMailboxLinkedCampaigns,
  groupMailboxCampaignsBySection,
} from '@/lib/email/mailbox-campaigns';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxCampaignsTabProps {
  mailbox: SenderMailbox;
}

function formatAudienceCount(count: number): string {
  return `${count.toLocaleString()} contact${count === 1 ? '' : 's'}`;
}

function CampaignRow({
  campaign,
  mailboxId,
  campaignHref,
}: {
  campaign: EmailCampaign;
  mailboxId: string;
  campaignHref: string;
}) {
  const sender = getMailboxCampaignSender(campaign, mailboxId);
  const subject = getCampaignSubject(campaign);
  const dateLabel = campaign.launchAt
    ? formatDetailDate(campaign.launchAt)
    : formatDetailDate(campaign.createdAt);
  const dateCaption = campaign.launchAt ? 'Launch' : 'Created';

  return (
    <Box className="flex flex-col gap-3 rounded-xl border border-surface-border px-4 py-3 transition-colors hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between">
      <Stack spacing={0.75} className="min-w-0 flex-1">
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="body2" className="truncate font-semibold">
            {campaign.name}
          </Typography>
          <Chip
            size="small"
            label={formatStatusLabel(campaign.status)}
            color={STATUS_COLORS[campaign.status]}
            className="font-medium"
          />
        </Stack>
        <Typography variant="caption" color="text.secondary" className="block truncate">
          {subject}
        </Typography>
        <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
          <Typography variant="caption" color="text.secondary">
            {formatAudienceCount(campaign.audienceCount)}
          </Typography>
          {sender?.dailySendQuota != null ? (
            <Typography variant="caption" color="text.secondary">
              {sender.dailySendQuota.toLocaleString()}/day quota
            </Typography>
          ) : null}
          <Typography variant="caption" color="text.secondary">
            {dateCaption} {dateLabel}
          </Typography>
        </Stack>
      </Stack>
      <Button
        component={Link}
        href={campaignHref}
        size="small"
        endIcon={<ArrowForwardOutlinedIcon fontSize="small" />}
        className="shrink-0 self-start rounded-xl normal-case sm:self-center"
      >
        View campaign
      </Button>
    </Box>
  );
}

export default function MailboxCampaignsTab({ mailbox }: MailboxCampaignsTabProps) {
  const toOrgPath = useOrgPath();
  const { campaigns, isLoading } = useEmailCampaigns();

  const linkedCampaigns = useMemo(
    () => getMailboxLinkedCampaigns(campaigns, mailbox.id),
    [campaigns, mailbox.id],
  );
  const groupedCampaigns = useMemo(
    () => groupMailboxCampaignsBySection(linkedCampaigns),
    [linkedCampaigns],
  );

  const runningCount = countMailboxCampaignsByStatus(linkedCampaigns, ['scheduled', 'sending']);
  const completedCount = countMailboxCampaignsByStatus(linkedCampaigns, ['sent']);
  const pausedCount = countMailboxCampaignsByStatus(linkedCampaigns, ['paused']);

  if (isLoading) {
    return (
      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="flex min-h-48 items-center justify-center p-8">
          <Stack spacing={2} sx={{ alignItems: 'center' }}>
            <CircularProgress size={28} />
            <Typography variant="body2" color="text.secondary">
              Loading campaigns...
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  if (linkedCampaigns.length === 0) {
    return (
      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-8 text-center">
          <CampaignOutlinedIcon className="mb-3 text-4xl text-primary/70" />
          <Typography variant="subtitle1" className="mb-2 font-bold">
            No campaigns linked yet
          </Typography>
          <Typography variant="body2" color="text.secondary" className="mx-auto max-w-md">
            Assign this mailbox when creating or editing a campaign. Every campaign that uses
            this sender will appear here.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Stack spacing={3}>
      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-5">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Stack spacing={0.5}>
              <Typography variant="subtitle1" className="font-bold">
                Campaign overview
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {linkedCampaigns.length} campaign{linkedCampaigns.length === 1 ? '' : 's'} using
                this mailbox
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Chip label={`${runningCount} running`} color="warning" variant="outlined" />
              <Chip label={`${completedCount} completed`} color="success" variant="outlined" />
              {pausedCount > 0 ? (
                <Chip label={`${pausedCount} paused`} color="info" variant="outlined" />
              ) : null}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {groupedCampaigns.map((group) => (
        <Card key={group.id} className="dashboard-panel rounded-2xl shadow-none">
          <CardContent className="p-5">
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', justifyContent: 'space-between' }}
              className="mb-4"
            >
              <Typography variant="subtitle1" className="font-bold">
                {group.label}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {group.campaigns.length}
              </Typography>
            </Stack>
            <Stack spacing={1.5}>
              {group.campaigns.map((campaign) => (
                <CampaignRow
                  key={campaign.id}
                  campaign={campaign}
                  mailboxId={mailbox.id}
                  campaignHref={toOrgPath(`/email/campaigns/${campaign.id}`)}
                />
              ))}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
