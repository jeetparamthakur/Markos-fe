'use client';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useCallback, useMemo, type SyntheticEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import MailboxCampaignsTab from '@/components/email/mailboxes/MailboxCampaignsTab';
import MailboxConnectionTab from '@/components/email/mailboxes/MailboxConnectionTab';
import MailboxDeliverabilityTab from '@/components/email/mailboxes/MailboxDeliverabilityTab';
import MailboxOverviewTab from '@/components/email/mailboxes/MailboxOverviewTab';
import MailboxSettingsTab from '@/components/email/mailboxes/MailboxSettingsTab';
import { useOrgPath } from '@/hooks/useOrgPath';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import type { toUpdateMailboxInput } from '@/lib/email/mailbox-form-utils';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

type MailboxDetailTab = 'overview' | 'campaigns' | 'deliverability' | 'settings' | 'connection';

const BASE_TAB_IDS: MailboxDetailTab[] = ['overview', 'campaigns', 'settings', 'connection'];

const TAB_LABELS: Record<MailboxDetailTab, string> = {
  overview: 'Overview',
  campaigns: 'Campaigns',
  deliverability: 'Deliverability',
  settings: 'Settings',
  connection: 'Connection',
};

function parseTab(value: string | null, tabIds: MailboxDetailTab[]): MailboxDetailTab {
  if (value && tabIds.includes(value as MailboxDetailTab)) {
    return value as MailboxDetailTab;
  }

  return 'overview';
}

interface MailboxDetailTabsProps {
  mailbox: SenderMailbox;
  isSaving: boolean;
  onUpdate: (input: ReturnType<typeof toUpdateMailboxInput>) => Promise<void>;
}

export default function MailboxDetailTabs({
  mailbox,
  isSaving,
  onUpdate,
}: MailboxDetailTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toOrgPath = useOrgPath();
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');
  const tabIds = useMemo<MailboxDetailTab[]>(
    () =>
      deliverabilityFeatureEnabled
        ? ['overview', 'campaigns', 'deliverability', 'settings', 'connection']
        : [...BASE_TAB_IDS],
    [deliverabilityFeatureEnabled],
  );
  const activeTab = useMemo(
    () => parseTab(searchParams.get('tab'), tabIds),
    [searchParams, tabIds],
  );
  const connectionHref = `${toOrgPath(`/email/mailboxes/${mailbox.id}`)}?tab=connection`;

  const handleTabChange = useCallback(
    (_event: SyntheticEvent, value: MailboxDetailTab) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('tab', value);
      router.replace(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  return (
    <Box>
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        className="mb-4 rounded-2xl border border-surface-border bg-surface px-1"
        sx={{
          minHeight: 48,
          '& .MuiTabs-indicator': {
            height: 3,
            borderRadius: '9999px',
          },
        }}
      >
        {tabIds.map((tabId) => (
          <Tab
            key={tabId}
            value={tabId}
            label={TAB_LABELS[tabId]}
            className="min-h-11 rounded-xl font-semibold normal-case"
          />
        ))}
      </Tabs>

      <Box role="tabpanel">
        {activeTab === 'overview' ? (
          <MailboxOverviewTab
            mailbox={mailbox}
            connectionHref={connectionHref}
            campaignsHref={`${toOrgPath(`/email/mailboxes/${mailbox.id}`)}?tab=campaigns`}
          />
        ) : null}
        {activeTab === 'campaigns' ? <MailboxCampaignsTab mailbox={mailbox} /> : null}
        {activeTab === 'deliverability' ? (
          <MailboxDeliverabilityTab
            mailbox={mailbox}
            isSaving={isSaving}
            onUpdate={onUpdate}
          />
        ) : null}
        {activeTab === 'settings' ? (
          <MailboxSettingsTab mailbox={mailbox} isSaving={isSaving} onUpdate={onUpdate} />
        ) : null}
        {activeTab === 'connection' ? (
          <MailboxConnectionTab mailbox={mailbox} isSaving={isSaving} onUpdate={onUpdate} />
        ) : null}
      </Box>
    </Box>
  );
}
