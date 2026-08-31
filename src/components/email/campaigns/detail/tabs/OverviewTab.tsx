'use client';

import Grid from '@mui/material/Grid';
import CampaignDetailsPanel from '@/components/email/campaigns/detail/CampaignDetailsPanel';
import CampaignStatusBreakdownPanel from '@/components/email/campaigns/detail/CampaignStatusBreakdownPanel';
import { useEmailCampaignProgress } from '@/hooks/useEmailCampaigns';
import type { EmailCampaign } from '@/lib/email/campaigns/types';
import type { CampaignDetailLabels } from '@/hooks/useCampaignDetailLabels';

interface OverviewTabProps {
  campaign: EmailCampaign;
  labels: CampaignDetailLabels;
}

export default function OverviewTab({ campaign, labels }: OverviewTabProps) {
  const { data: progress, isLoading } = useEmailCampaignProgress(campaign.id);

  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, md: 6 }}>
        <CampaignStatusBreakdownPanel
          items={progress?.recipientStatusBreakdown ?? []}
          isLoading={isLoading}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <CampaignDetailsPanel campaign={campaign} labels={labels} />
      </Grid>
    </Grid>
  );
}
