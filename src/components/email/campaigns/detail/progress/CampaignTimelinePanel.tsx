'use client';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { formatDetailDate } from '@/lib/email/campaigns/detail-utils';
import type { EmailCampaignProgressTimeline } from '@/lib/email/campaigns/progress-types';

interface CampaignTimelinePanelProps {
  timeline: EmailCampaignProgressTimeline;
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Box className="dashboard-stat-card rounded-2xl p-4 text-center">
      <Typography variant="caption" color="text.secondary" className="uppercase">
        {label}
      </Typography>
      <Typography variant="h6" className="mt-1 font-bold">
        {value}
      </Typography>
    </Box>
  );
}

export default function CampaignTimelinePanel({
  timeline,
}: CampaignTimelinePanelProps) {
  const estCompletion = timeline.isComplete
    ? 'Complete'
    : formatDetailDate(timeline.estimatedEndAt);

  return (
    <Box className="dashboard-panel rounded-2xl p-4 md:p-6">
      <Typography variant="h6" className="mb-4 font-bold">
        Campaign Timeline
      </Typography>

      <Grid container spacing={2} className="mb-5">
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile
            label="Launch Date"
            value={formatDetailDate(timeline.launchAt)}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile label="Days Running" value={`${timeline.daysRunning}d`} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile
            label="Contacts Left"
            value={timeline.contactsLeft.toLocaleString()}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile label="Est. Completion" value={estCompletion} />
        </Grid>
      </Grid>

      <Box className="relative mb-3 pt-6">
        {timeline.todayPercent !== null ? (
          <Box
            className="absolute top-0 -translate-x-1/2"
            style={{ left: `${timeline.todayPercent}%` }}
          >
            <Typography variant="caption" className="font-semibold text-red-500">
              Today
            </Typography>
            <Box className="mx-auto mt-0.5 h-3 w-0.5 bg-red-500" />
          </Box>
        ) : null}

        <Box className="relative h-3 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/80">
          <Box
            className="absolute inset-y-0 left-0 rounded-full bg-primary"
            style={{ width: `${timeline.percentComplete}%` }}
          />
        </Box>

        <StackLabels
          launchAt={timeline.launchAt}
          estimatedEndAt={timeline.estimatedEndAt}
        />
      </Box>

      <Box className="flex flex-wrap items-center justify-between gap-2">
        <Typography variant="body2" color="text.secondary">
          {timeline.percentComplete}% complete
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {timeline.sentCount.toLocaleString()} sent of{' '}
          {timeline.totalContacts.toLocaleString()} total
        </Typography>
      </Box>
    </Box>
  );
}

function StackLabels({
  launchAt,
  estimatedEndAt,
}: {
  launchAt: string | null;
  estimatedEndAt: string | null;
}) {
  return (
    <Box className="mt-2 flex justify-between">
      <Typography variant="caption" color="text.secondary">
        {formatDetailDate(launchAt)}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {formatDetailDate(estimatedEndAt)}
      </Typography>
    </Box>
  );
}
