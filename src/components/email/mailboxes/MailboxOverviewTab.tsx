'use client';

import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import MailboxConnectionDetails from '@/components/email/mailboxes/MailboxConnectionDetails';
import MailboxProviderAvatar from '@/components/email/mailboxes/MailboxProviderAvatar';
import { useEmailCampaigns } from '@/hooks/useEmailCampaigns';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import {
  getSendProgressColor,
  getSendProgressValue,
  mailboxNeedsAttention,
} from '@/lib/email/mailbox-display';
import { getMailboxLinkedCampaigns } from '@/lib/email/mailbox-campaigns';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxOverviewTabProps {
  mailbox: SenderMailbox;
  connectionHref: string;
  campaignsHref: string;
}

export default function MailboxOverviewTab({
  mailbox,
  connectionHref,
  campaignsHref,
}: MailboxOverviewTabProps) {
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');
  const { campaigns } = useEmailCampaigns();

  const linkedCampaigns = getMailboxLinkedCampaigns(campaigns, mailbox.id);
  const activeCampaigns = linkedCampaigns.filter(
    (campaign) => campaign.status === 'scheduled' || campaign.status === 'sending',
  );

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

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card className="dashboard-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5">
              <Typography variant="subtitle1" className="mb-4 font-bold">
                Sending today
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                className="mb-2"
              >
                <Typography variant="body2" color="text.secondary">
                  {mailbox.dailySendsUsed} of {mailbox.dailySendLimit} sends used
                </Typography>
                <Typography variant="body2" className="font-semibold">
                  {Math.round(progressValue)}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={progressValue}
                color={progressColor}
                className="h-2.5 rounded-full"
              />
              <Typography variant="body2" color="text.secondary" className="mt-3">
                {remainingSends.toLocaleString()} sends remaining before today&apos;s limit.
              </Typography>
              {needsAttention ? (
                <Typography variant="body2" className="mt-2 font-medium text-amber-700">
                  This mailbox needs attention — check connection or daily limits.
                </Typography>
              ) : null}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card className="dashboard-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5">
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }} className="mb-3">
                <MailboxProviderAvatar provider={mailbox.provider} size="sm" />
                <Typography variant="subtitle1" className="font-bold">
                  At a glance
                </Typography>
              </Stack>
              <Stack spacing={1.25}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Linked campaigns
                  </Typography>
                  <Button
                    component={Link}
                    href={campaignsHref}
                    size="small"
                    className="min-w-0 rounded-lg px-1.5 normal-case"
                  >
                    {linkedCampaigns.length}
                  </Button>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Active sends
                  </Typography>
                  <Typography variant="body2" className="font-semibold">
                    {activeCampaigns.length}
                  </Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Warmup
                  </Typography>
                  <Typography variant="body2" className="font-semibold">
                    {mailbox.warmupEnabled ? 'Enabled' : 'Off'}
                  </Typography>
                </Stack>
                {deliverabilityFeatureEnabled ? (
                  <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">
                      Deliverability
                    </Typography>
                    <Typography variant="body2" className="font-semibold">
                      {mailbox.deliverabilityEnabled ? 'Enabled' : 'Off'}
                    </Typography>
                  </Stack>
                ) : null}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-5">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ alignItems: { sm: 'flex-start' }, justifyContent: 'space-between' }}
            className="mb-4"
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
              <CheckCircleOutlinedIcon className="mt-0.5 text-primary" />
              <Stack spacing={0.5}>
                <Typography variant="subtitle1" className="font-bold">
                  Connection summary
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Credentials are stored securely and never shown in full.
                </Typography>
              </Stack>
            </Stack>
            <Button
              component={Link}
              href={connectionHref}
              size="small"
              className="shrink-0 rounded-xl normal-case"
            >
              Manage connection
            </Button>
          </Stack>
          <MailboxConnectionDetails mailbox={mailbox} />
        </CardContent>
      </Card>
    </Stack>
  );
}
