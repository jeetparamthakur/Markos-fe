'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import CampaignTimelinePanel from '@/components/email/campaigns/detail/progress/CampaignTimelinePanel';
import DispositionSummaryPanel from '@/components/email/campaigns/detail/progress/DispositionSummaryPanel';
import ReplyBreakdownPanel from '@/components/email/campaigns/detail/progress/ReplyBreakdownPanel';
import SequenceFunnelPanel from '@/components/email/campaigns/detail/progress/SequenceFunnelPanel';
import { useEmailCampaignProgress } from '@/hooks/useEmailCampaigns';

interface ProgressTabProps {
  campaignId: string;
}

export default function ProgressTab({ campaignId }: ProgressTabProps) {
  const { data: progress, error, isLoading, refetch } =
    useEmailCampaignProgress(campaignId);

  if (isLoading) {
    return (
      <Stack spacing={3}>
        <Skeleton height={220} className="rounded-2xl" />
        <Skeleton height={360} className="rounded-2xl" />
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton height={320} className="rounded-2xl" />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton height={320} className="rounded-2xl" />
          </Grid>
        </Grid>
      </Stack>
    );
  }

  if (error || !progress) {
    return (
      <Alert
        severity="error"
        className="rounded-2xl"
        action={
          <Button color="inherit" size="small" onClick={() => void refetch()}>
            Retry
          </Button>
        }
      >
        {error ?? 'Failed to load campaign progress'}
      </Alert>
    );
  }

  return (
    <Stack spacing={3}>
      <CampaignTimelinePanel timeline={progress.timeline} />
      <SequenceFunnelPanel
        timeline={progress.timeline}
        steps={progress.sequenceFunnel}
      />
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ReplyBreakdownPanel items={progress.replyBreakdown} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <DispositionSummaryPanel items={progress.dispositionSummary} />
        </Grid>
      </Grid>
    </Stack>
  );
}
