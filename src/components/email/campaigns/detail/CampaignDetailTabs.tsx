'use client';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useState } from 'react';
import OverviewTab from '@/components/email/campaigns/detail/tabs/OverviewTab';
import ActivityTab from '@/components/email/campaigns/detail/tabs/ActivityTab';
import ContactsTab from '@/components/email/campaigns/detail/tabs/ContactsTab';
import ProgressTab from '@/components/email/campaigns/detail/tabs/ProgressTab';
import SequenceTab from '@/components/email/campaigns/detail/tabs/SequenceTab';
import type { EmailCampaign } from '@/lib/email/campaigns/types';
import type { CampaignDetailLabels } from '@/hooks/useCampaignDetailLabels';

type DetailTab = 'overview' | 'progress' | 'activity' | 'contacts' | 'sequence';

interface CampaignDetailTabsProps {
  campaign: EmailCampaign;
  labels: CampaignDetailLabels;
}

export default function CampaignDetailTabs({
  campaign,
  labels,
}: CampaignDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const tabs: Array<{ id: DetailTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'progress', label: 'Progress' },
    {
      id: 'contacts',
      label: `Contacts (${campaign.audienceCount.toLocaleString()})`,
    },
    { id: 'sequence', label: 'Sequence' },
    { id: 'activity', label: 'Activity' },
  ];

  return (
    <Box>
      <Tabs
        value={activeTab}
        onChange={(_event, value: DetailTab) => setActiveTab(value)}
        variant="scrollable"
        scrollButtons="auto"
        className="mb-4 border-b border-surface-border"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            value={tab.id}
            label={tab.label}
            className="min-h-12 font-semibold normal-case"
          />
        ))}
      </Tabs>

      <Box role="tabpanel">
        {activeTab === 'overview' ? (
          <OverviewTab campaign={campaign} labels={labels} />
        ) : null}
        {activeTab === 'progress' ? (
          <ProgressTab campaignId={campaign.id} />
        ) : null}
        {activeTab === 'activity' ? (
          <ActivityTab campaignId={campaign.id} />
        ) : null}
        {activeTab === 'contacts' ? (
          <ContactsTab campaign={campaign} labels={labels} />
        ) : null}
        {activeTab === 'sequence' ? <SequenceTab campaign={campaign} /> : null}
      </Box>
    </Box>
  );
}
