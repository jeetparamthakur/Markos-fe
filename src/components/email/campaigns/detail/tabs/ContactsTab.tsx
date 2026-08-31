'use client';

import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import AddCampaignRecipientDialog from '@/components/email/campaigns/detail/AddCampaignRecipientDialog';
import CampaignRecipientsTable from '@/components/email/campaigns/detail/CampaignRecipientsTable';
import RecipientDetailDrawer from '@/components/email/campaigns/detail/RecipientDetailDrawer';
import { useAddCampaignRecipient } from '@/hooks/useAddCampaignRecipient';
import {
  useCampaignRecipients,
  useEmailCampaign,
} from '@/hooks/useEmailCampaigns';
import { useOrgPath } from '@/hooks/useOrgPath';
import type { EmailCampaign } from '@/lib/email/campaigns/types';
import type { CampaignDetailLabels } from '@/hooks/useCampaignDetailLabels';
import type {
  CampaignRecipientDetail,
  CampaignRecipientEngagementStatus,
  CampaignRecipientDisposition,
} from '@/lib/email/campaigns/recipient-types';
import { CAMPAIGN_RECIPIENT_STATUS_OPTIONS } from '@/lib/email/campaigns/recipient-types';
import { CAMPAIGN_RECIPIENT_DISPOSITION_OPTIONS } from '@/lib/email/campaigns/audience-types';
import { getAudienceListPath } from '@/lib/email/lists/paths';

interface ContactsTabProps {
  campaign: EmailCampaign;
  labels: CampaignDetailLabels;
}

export default function ContactsTab({ campaign, labels }: ContactsTabProps) {
  const toOrgPath = useOrgPath();
  const hasAudience = Boolean(campaign.audienceListId);
  const canAddRecipient =
    campaign.status === 'scheduled' || campaign.status === 'sending';
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CampaignRecipientEngagementStatus | ''>(
    '',
  );
  const [disposition, setDisposition] = useState<
    CampaignRecipientDisposition | ''
  >('');
  const [page, setPage] = useState(1);
  const [selectedRecipient, setSelectedRecipient] =
    useState<CampaignRecipientDetail | null>(null);
  const limit = 25;

  const recipientsQuery = useMemo(
    () => ({
      search,
      status: status || undefined,
      disposition: disposition || undefined,
      page,
      limit,
    }),
    [search, status, disposition, page],
  );

  const { data: recipientsPage, isLoading, refetch: refetchRecipients } =
    useCampaignRecipients(campaign.id, recipientsQuery);
  const { refetch: refetchCampaign } = useEmailCampaign(campaign.id);

  const refreshRecipients = async () => {
    await Promise.all([refetchRecipients(), refetchCampaign()]);
  };

  const { addRecipient, isAdding } = useAddCampaignRecipient({
    onSuccess: refreshRecipients,
  });

  const listTypeLabel =
    campaign.audienceListType === 'contact' ? 'Contact list' : 'Manual list';

  const audienceListHref =
    campaign.audienceListId && campaign.audienceListType
      ? toOrgPath(
          getAudienceListPath(
            campaign.audienceListType,
            campaign.audienceListId,
          ),
        )
      : toOrgPath('/email/lists');

  const total = recipientsPage?.total ?? 0;

  if (!hasAudience) {
    return (
      <Box className="dashboard-panel flex min-h-[240px] flex-col items-center justify-center rounded-2xl p-6 text-center">
        <Typography variant="subtitle1" className="font-bold">
          No audience selected
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mt-1 max-w-md">
          This campaign does not have an audience list yet. Add contacts during
          campaign setup before scheduling.
        </Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Box className="dashboard-panel rounded-2xl p-4 md:p-6">
        <Typography variant="h6" className="mb-3 font-bold">
          Audience
        </Typography>

        <Stack spacing={2}>
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Typography variant="body2" color="text.secondary">
              List type
            </Typography>
            <Typography variant="body2" className="font-medium">
              {listTypeLabel}
            </Typography>
          </Stack>
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Typography variant="body2" color="text.secondary">
              List name
            </Typography>
            <Typography variant="body2" className="font-medium">
              {labels.audienceListName}
            </Typography>
          </Stack>
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Typography variant="body2" color="text.secondary">
              Recipients
            </Typography>
            <Typography variant="body2" className="font-medium">
              {campaign.audienceCount.toLocaleString()}
            </Typography>
          </Stack>
        </Stack>

        <Button
          component={Link}
          href={audienceListHref}
          variant="outlined"
          endIcon={<OpenInNewOutlinedIcon />}
          className="mt-4 rounded-xl"
        >
          View list
        </Button>
      </Box>

      <Box className="dashboard-panel rounded-2xl p-4 md:p-6">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ mb: 3, alignItems: { md: 'center' }, justifyContent: 'space-between' }}
        >
          <Typography variant="h6" className="font-bold">
            Recipient tracking
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            {canAddRecipient ? (
              <Button
                variant="contained"
                startIcon={<PersonAddOutlinedIcon />}
                onClick={() => setIsAddDialogOpen(true)}
                className="rounded-xl"
              >
                Add person
              </Button>
            ) : null}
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
            <FormControl size="small" className="min-w-[160px]">
              <InputLabel id="recipient-status-filter">Engagement</InputLabel>
              <Select
                labelId="recipient-status-filter"
                label="Engagement"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as CampaignRecipientEngagementStatus | '');
                  setPage(1);
                }}
              >
                <MenuItem value="">All engagement</MenuItem>
                {CAMPAIGN_RECIPIENT_STATUS_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" className="min-w-[160px]">
              <InputLabel id="recipient-disposition-filter">Disposition</InputLabel>
              <Select
                labelId="recipient-disposition-filter"
                label="Disposition"
                value={disposition}
                onChange={(event) => {
                  setDisposition(
                    event.target.value as CampaignRecipientDisposition | '',
                  );
                  setPage(1);
                }}
              >
                <MenuItem value="">All dispositions</MenuItem>
                {CAMPAIGN_RECIPIENT_DISPOSITION_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        <CampaignRecipientsTable
          recipients={recipientsPage?.items ?? []}
          isLoading={isLoading}
          onRowClick={setSelectedRecipient}
          campaignId={campaign.id}
          onActionSuccess={refreshRecipients}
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

      <RecipientDetailDrawer
        campaignId={campaign.id}
        recipient={selectedRecipient}
        open={Boolean(selectedRecipient)}
        onClose={() => setSelectedRecipient(null)}
      />

      <AddCampaignRecipientDialog
        open={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        isSubmitting={isAdding}
        onSubmit={async (input) => {
          await addRecipient(campaign.id, input);
        }}
      />
    </Stack>
  );
}
