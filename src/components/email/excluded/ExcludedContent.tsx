'use client';

import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import CampaignRecipientExcludeActions from '@/components/email/campaigns/CampaignRecipientExcludeActions';
import GlobalSuppressionsPanel from '@/components/email/excluded/GlobalSuppressionsPanel';
import DataTable from '@/components/data-table/DataTable';
import {
  useCampaignAudienceRecipients,
  useCampaignRecipientExclusionActions,
} from '@/hooks/useCampaignAudienceExclusions';
import { useContactLists } from '@/hooks/useContactLists';
import { useEmailCampaigns } from '@/hooks/useEmailCampaigns';
import { useManualLists } from '@/hooks/useManualLists';
import { useOrgPath } from '@/hooks/useOrgPath';
import type { CampaignAudienceRecipient } from '@/lib/email/campaigns/audience-types';
import { CAMPAIGN_AUDIENCE_VIEW_OPTIONS } from '@/lib/email/campaigns/audience-types';
import {
  CAMPAIGN_RECIPIENT_DISPOSITION_COLORS,
  CAMPAIGN_RECIPIENT_DISPOSITION_LABELS,
} from '@/lib/email/campaigns/disposition-utils';
import { formatTrackingTimestamp } from '@/lib/email/campaigns/recipient-status-utils';

interface AudienceRow extends Record<string, unknown> {
  id: string;
  email: string;
  campaignName: string;
  listName: string;
  step: number;
  lastSentAt: string | null;
  disposition: string;
  recipient: CampaignAudienceRecipient;
}

function toAudienceRow(
  recipient: CampaignAudienceRecipient,
  listName: string,
): AudienceRow {
  return {
    id: recipient.id,
    email: recipient.email,
    campaignName: recipient.campaignName,
    listName,
    step: recipient.currentStepOrder,
    lastSentAt: recipient.lastSentAt,
    disposition: recipient.contactDisposition,
    recipient,
  };
}

export default function ExcludedContent() {
  const toOrgPath = useOrgPath();
  const { campaigns } = useEmailCampaigns();
  const { lists: contactLists } = useContactLists();
  const { lists: manualLists } = useManualLists();

  const [campaignId, setCampaignId] = useState('');
  const [view, setView] = useState<'all' | 'excluded'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 25;

  const scheduledCampaigns = useMemo(
    () => campaigns.filter((campaign) => campaign.status !== 'draft'),
    [campaigns],
  );

  const audienceQuery = useMemo(
    () => ({
      campaignId: campaignId || undefined,
      disposition: view,
      search,
      page,
      limit,
    }),
    [campaignId, view, search, page],
  );

  const {
    data: audiencePage,
    isLoading,
    refetch: refetchAudience,
  } = useCampaignAudienceRecipients(audienceQuery);

  const { excludeRecipient, includeRecipient, isUpdating } =
    useCampaignRecipientExclusionActions({
      onSuccess: async () => {
        await refetchAudience();
      },
    });

  const listNameById = useMemo(() => {
    const names = new Map<string, string>();

    for (const list of contactLists) {
      names.set(list.id, list.name);
    }

    for (const list of manualLists) {
      names.set(list.id, list.name);
    }

    return names;
  }, [contactLists, manualLists]);

  const rows = (audiencePage?.items ?? []).map((recipient) =>
    toAudienceRow(
      recipient,
      listNameById.get(recipient.audienceListId) ?? 'Unknown list',
    ),
  );

  const total = audiencePage?.total ?? 0;

  return (
    <Stack spacing={3}>
      <Box className="dashboard-panel rounded-2xl p-4 md:p-6">
        <Typography variant="body2" color="text.secondary" className="mb-4">
          Exclude contacts from specific campaigns. Excluded contacts will not
          receive further emails but keep their place in the sequence.
        </Typography>

        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2}
          sx={{ mb: 3, alignItems: { lg: 'center' } }}
        >
          <FormControl size="small" className="min-w-[220px]">
            <InputLabel id="excluded-campaign-filter">Campaign</InputLabel>
            <Select
              labelId="excluded-campaign-filter"
              label="Campaign"
              value={campaignId}
              onChange={(event) => {
                setCampaignId(event.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All campaigns</MenuItem>
              {scheduledCampaigns.map((campaign) => (
                <MenuItem key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" className="min-w-[180px]">
            <InputLabel id="excluded-view-filter">View</InputLabel>
            <Select
              labelId="excluded-view-filter"
              label="View"
              value={view}
              onChange={(event) => {
                setView(event.target.value as 'all' | 'excluded');
                setPage(1);
              }}
            >
              {CAMPAIGN_AUDIENCE_VIEW_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            size="small"
            label="Search email"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="min-w-[220px]"
          />
        </Stack>

        <DataTable<AudienceRow>
          tableId="campaign-audience-exclusions"
          rows={rows}
          getRowId={(row) => row.id}
          isLoading={isLoading}
          excludeFields={['id', 'recipient']}
          columnOverrides={{
            email: { label: 'Email' },
            campaignName: {
              label: 'Campaign',
              render: (row) => (
                <Button
                  component={Link}
                  href={toOrgPath(
                    `/email/campaigns/${row.recipient.campaignId}`,
                  )}
                  size="small"
                  className="normal-case"
                  onClick={(event) => event.stopPropagation()}
                >
                  {row.campaignName}
                </Button>
              ),
            },
            listName: { label: 'List' },
            step: { label: 'Step' },
            lastSentAt: {
              label: 'Last sent',
              render: (row) => formatTrackingTimestamp(row.lastSentAt),
            },
            disposition: {
              label: 'Status',
              render: (row) => {
                const disposition = row.disposition as CampaignAudienceRecipient['contactDisposition'];

                return (
                  <Chip
                    label={
                      CAMPAIGN_RECIPIENT_DISPOSITION_LABELS[disposition] ??
                      row.disposition
                    }
                    color={
                      CAMPAIGN_RECIPIENT_DISPOSITION_COLORS[disposition] ??
                      'default'
                    }
                    size="small"
                    className="rounded-lg"
                  />
                );
              },
            },
          }}
          rowActions={(row) => (
            <CampaignRecipientExcludeActions
              campaignId={row.recipient.campaignId}
              recipientId={row.recipient.id}
              email={row.recipient.email}
              contactDisposition={row.recipient.contactDisposition}
              isUpdating={isUpdating}
              onExclude={excludeRecipient}
              onInclude={includeRecipient}
            />
          )}
          emptyMessage={
            scheduledCampaigns.length === 0
              ? 'No scheduled campaigns yet. Schedule a campaign to manage exclusions.'
              : 'No campaign contacts found.'
          }
          noResultsMessage="No contacts match your filters."
          enableSearch={false}
          enablePagination={false}
          persistPreferences={false}
        />

        {total > limit ? (
          <Stack
            direction="row"
            spacing={2}
            sx={{ mt: 3, alignItems: 'center', justifyContent: 'flex-end' }}
          >
            <Typography variant="body2" color="text.secondary">
              Page {page} of {Math.ceil(total / limit)}
            </Typography>
            <Button
              variant="outlined"
              size="small"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-xl"
            >
              Previous
            </Button>
            <Button
              variant="outlined"
              size="small"
              disabled={page * limit >= total}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-xl"
            >
              Next
            </Button>
          </Stack>
        ) : null}
      </Box>

      <Accordion
        defaultExpanded={false}
        className="dashboard-panel rounded-2xl before:hidden"
        disableGutters
        elevation={0}
      >
        <AccordionSummary expandIcon={<ExpandMoreOutlinedIcon />}>
          <Typography variant="h6" className="font-bold">
            Global suppressions (bounces &amp; unsubscribes)
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <GlobalSuppressionsPanel />
        </AccordionDetails>
      </Accordion>
    </Stack>
  );
}
