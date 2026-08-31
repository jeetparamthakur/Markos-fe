'use client';

import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import SettingsNavButton from '@/components/settings/SettingsNavButton';
import { useNotify } from '@/hooks/useNotify';
import {
  formatCampaignMeta,
  formatStatusLabel,
  STATUS_COLORS,
  truncateId,
} from '@/lib/email/campaigns/detail-utils';
import type { EmailCampaign } from '@/lib/email/campaigns/types';
import type { CampaignDetailLabels } from '@/hooks/useCampaignDetailLabels';

interface CampaignDetailHeaderProps {
  campaign: EmailCampaign | null;
  labels: CampaignDetailLabels;
  isLoading: boolean;
  onSyncTracking?: () => void;
  isSyncingTracking?: boolean;
  onOpenAdvanced?: () => void;
  canUpdate?: boolean;
  onContinueEditing?: () => void;
  onDeleteDraft?: () => void;
  isDeletingDraft?: boolean;
  canDelete?: boolean;
}

export default function CampaignDetailHeader({
  campaign,
  labels,
  isLoading,
  onSyncTracking,
  isSyncingTracking = false,
  onOpenAdvanced,
  canUpdate = false,
  onContinueEditing,
  onDeleteDraft,
  isDeletingDraft = false,
  canDelete = false,
}: CampaignDetailHeaderProps) {
  const { notifySuccess } = useNotify();

  async function handleCopyId() {
    if (!campaign) {
      return;
    }

    try {
      await navigator.clipboard.writeText(campaign.id);
      notifySuccess('Campaign ID copied');
    } catch {
      // clipboard unavailable
    }
  }

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton width={160} height={40} className="rounded-2xl" />
        <Skeleton width="60%" height={40} />
        <Skeleton width="40%" height={24} />
      </Stack>
    );
  }

  if (!campaign) {
    return null;
  }

  const metaLine = formatCampaignMeta(
    labels.typeLabel,
    labels.regionLabel,
    campaign.mailboxSenders,
  );
  const isDraft = campaign.status === 'draft';

  return (
    <Stack spacing={2}>
      <SettingsNavButton href="/email/campaigns" label="Back to campaigns" />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ alignItems: { md: 'flex-start' }, justifyContent: 'space-between' }}
      >
        <Box className="min-w-0 flex-1">
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
          >
            <Typography variant="h4" component="h1" className="font-bold">
              {campaign.name}
            </Typography>
            {labels.brandLabel !== '—' ? (
              <Chip
                label={labels.brandLabel}
                color="primary"
                size="small"
                className="rounded-lg font-medium"
              />
            ) : null}
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', mt: 1, flexWrap: 'wrap' }}
          >
            <Typography variant="body2" color="text.secondary">
              {metaLine}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ·
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
              <Typography
                variant="body2"
                color="text.secondary"
                className="font-mono text-xs"
              >
                {truncateId(campaign.id)}
              </Typography>
              <Tooltip title="Copy campaign ID">
                <IconButton
                  size="small"
                  aria-label="Copy campaign ID"
                  onClick={() => void handleCopyId()}
                  className="text-text-secondary"
                >
                  <ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>

          {campaign.goal ? (
            <Chip
              icon={<RocketLaunchOutlinedIcon sx={{ fontSize: 16 }} />}
              label={campaign.goal}
              size="small"
              variant="outlined"
              className="mt-2 rounded-lg"
            />
          ) : null}

          {labels.customFieldLabels.length > 0 ? (
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', mt: 1.5, flexWrap: 'wrap', gap: 1 }}
            >
              {labels.customFieldLabels.map((field) => (
                <Chip
                  key={field.label}
                  label={`${field.label}: ${field.value}`}
                  size="small"
                  variant="outlined"
                  className="rounded-lg"
                />
              ))}
            </Stack>
          ) : null}
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', flexWrap: 'wrap' }}
          className="shrink-0"
        >
          {isDraft && canUpdate && onContinueEditing ? (
            <Button
              variant="contained"
              size="small"
              startIcon={<EditOutlinedIcon />}
              onClick={onContinueEditing}
              className="rounded-xl normal-case shadow-none"
            >
              Continue editing
            </Button>
          ) : null}
          {isDraft && canDelete && onDeleteDraft ? (
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<DeleteOutlineOutlinedIcon />}
              onClick={onDeleteDraft}
              disabled={isDeletingDraft}
              className="rounded-xl normal-case"
            >
              Delete draft
            </Button>
          ) : null}
          {canUpdate && onOpenAdvanced ? (
            <Button
              variant="outlined"
              size="small"
              startIcon={<TuneOutlinedIcon />}
              onClick={onOpenAdvanced}
              className="rounded-xl normal-case"
            >
              Advanced
            </Button>
          ) : null}
          {onSyncTracking && !isDraft ? (
            <Button
              variant="contained"
              size="small"
              startIcon={<SyncOutlinedIcon />}
              onClick={onSyncTracking}
              disabled={isSyncingTracking}
              className="rounded-xl normal-case shadow-none"
            >
              {isSyncingTracking ? 'Syncing…' : 'Sync tracking'}
            </Button>
          ) : null}
          <Chip
            label={formatStatusLabel(campaign.status)}
            color={STATUS_COLORS[campaign.status]}
            className="rounded-xl px-1 capitalize"
          />
        </Stack>
      </Stack>
    </Stack>
  );
}
