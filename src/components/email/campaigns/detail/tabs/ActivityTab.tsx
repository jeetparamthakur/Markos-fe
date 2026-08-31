'use client';

import CampaignActivityFeed from '@/components/email/campaigns/detail/activity/CampaignActivityFeed';

interface ActivityTabProps {
  campaignId: string;
}

export default function ActivityTab({ campaignId }: ActivityTabProps) {
  return <CampaignActivityFeed campaignId={campaignId} />;
}
