'use client';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  formatDetailDate,
  formatFollowUpGaps,
  getMaxFollowUps,
} from '@/lib/email/campaigns/detail-utils';
import {
  formatActiveWeekdays,
  formatMinutesAsTime,
  formatSendingWindowDuration,
  formatTimezoneLabel,
} from '@/lib/email/campaigns/schedule-utils';
import type { EmailCampaign } from '@/lib/email/campaigns/types';
import type { CampaignDetailLabels } from '@/hooks/useCampaignDetailLabels';

interface SummaryRowProps {
  label: string;
  value: string;
}

function SummaryRow({ label, value }: SummaryRowProps) {
  return (
    <Grid container spacing={2} className="py-2">
      <Grid size={{ xs: 5, sm: 4 }}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Grid>
      <Grid size={{ xs: 7, sm: 8 }}>
        <Typography variant="body2" className="text-right font-medium">
          {value}
        </Typography>
      </Grid>
    </Grid>
  );
}

interface CampaignDetailsPanelProps {
  campaign: EmailCampaign;
  labels: CampaignDetailLabels;
}

export default function CampaignDetailsPanel({
  campaign,
  labels,
}: CampaignDetailsPanelProps) {
  const sendingWindow =
    campaign.sendingWindowStartMinutes !== null &&
    campaign.sendingWindowEndMinutes !== null
      ? formatSendingWindowDuration(
          campaign.sendingWindowStartMinutes,
          campaign.sendingWindowEndMinutes,
        )
      : '—';

  return (
    <Box className="dashboard-panel h-full rounded-2xl p-4 md:p-5">
      <Typography variant="h6" className="mb-2 font-bold">
        Campaign Details
      </Typography>

      <Stack divider={<Box className="border-t border-surface-border" />}>
        <SummaryRow label="Launch Date" value={formatDetailDate(campaign.launchAt)} />
        <SummaryRow
          label="End Date"
          value={formatDetailDate(campaign.estimatedEndAt)}
        />
        <SummaryRow
          label="Daily Batch"
          value={`${campaign.dailyBatchSize.toLocaleString()} emails/day`}
        />
        <SummaryRow
          label="Max Follow-ups"
          value={String(getMaxFollowUps(campaign.steps))}
        />
        <SummaryRow
          label="Follow-up Gaps"
          value={formatFollowUpGaps(campaign.steps)}
        />
        <SummaryRow label="Audience" value={labels.audienceSummary} />
        <SummaryRow label="Sending Window" value={sendingWindow} />
        <SummaryRow
          label="Timezone"
          value={
            campaign.timezone
              ? formatTimezoneLabel(campaign.timezone)
              : '—'
          }
        />
        <SummaryRow
          label="Active Days"
          value={formatActiveWeekdays(campaign.activeWeekdays)}
        />
        <SummaryRow
          label="Scheduled At"
          value={formatDetailDate(campaign.scheduledAt)}
        />
        {campaign.sendingWindowStartMinutes !== null ? (
          <SummaryRow
            label="First Send"
            value={formatMinutesAsTime(campaign.sendingWindowStartMinutes)}
          />
        ) : null}
      </Stack>
    </Box>
  );
}
