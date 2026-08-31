'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import CampaignDetailHeader from '@/components/email/campaigns/detail/CampaignDetailHeader';
import CampaignDetailTabs from '@/components/email/campaigns/detail/CampaignDetailTabs';
import CampaignMetricsBar from '@/components/email/campaigns/detail/CampaignMetricsBar';
import CampaignAdvancedFieldsDrawer, {
  type CampaignAdvancedFieldValues,
} from '@/components/email/campaigns/shared/CampaignAdvancedFieldsDrawer';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import SettingsNavButton from '@/components/settings/SettingsNavButton';
import { useCampaignDetailLabels } from '@/hooks/useCampaignDetailLabels';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useNotify } from '@/hooks/useNotify';
import { useOrgPath } from '@/hooks/useOrgPath';
import {
  useDeleteEmailCampaign,
  useEmailCampaign,
  useEmailCampaignProgress,
  useSyncCampaignTracking,
  useUpdateEmailCampaign,
} from '@/hooks/useEmailCampaigns';

interface CampaignDetailContentProps {
  campaignId: string;
}

export default function CampaignDetailContent({
  campaignId,
}: CampaignDetailContentProps) {
  const router = useRouter();
  const toOrgPath = useOrgPath();
  const { notifySuccess, notifyError } = useNotify();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advancedSession, setAdvancedSession] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const canUpdateCampaigns = useHasPermission('email-campaigns:update');
  const canDeleteCampaigns = useHasPermission('email-campaigns:delete');
  const { data: campaign, error, isLoading, refetch } = useEmailCampaign(campaignId);
  const { updateCampaign, isUpdating } = useUpdateEmailCampaign();
  const { deleteCampaign, isDeleting } = useDeleteEmailCampaign();
  const {
    data: progress,
    isLoading: isProgressLoading,
    refetch: refetchProgress,
  } = useEmailCampaignProgress(campaignId);
  const {
    mutate: syncTracking,
    isLoading: isSyncingTracking,
    error: syncError,
  } = useSyncCampaignTracking();
  const labels = useCampaignDetailLabels(campaign);

  const advancedInitialValues = useMemo<CampaignAdvancedFieldValues>(
    () => ({
      type: campaign?.campaignTypeId ?? '',
      brand: campaign?.brandId ?? '',
      region: campaign?.regionId ?? '',
      customFieldValues: campaign?.customFieldValues ?? {},
    }),
    [
      campaign?.brandId,
      campaign?.campaignTypeId,
      campaign?.customFieldValues,
      campaign?.regionId,
    ],
  );

  async function handleSaveAdvanced(values: CampaignAdvancedFieldValues) {
    if (!campaign) {
      return;
    }

    const normalizedCustomFieldValues = Object.fromEntries(
      Object.entries(values.customFieldValues).filter(([, value]) => value.trim()),
    );

    await updateCampaign(campaign.id, {
      campaignTypeId: values.type || null,
      brandId: values.brand || null,
      regionId: values.region || null,
      customFieldValues: normalizedCustomFieldValues,
    });
    await refetch();
    notifySuccess('Campaign classification updated');
  }

  async function handleDeleteDraft() {
    if (!campaign) {
      return;
    }

    try {
      await deleteCampaign(campaign.id);
      notifySuccess('Draft deleted');
      router.push(toOrgPath('/email/campaigns'));
    } catch {
      notifyError('Unable to delete this draft. Please try again.');
    } finally {
      setDeleteOpen(false);
    }
  }

  async function handleSyncTracking() {
    try {
      const result = await syncTracking(undefined);

      if (result.started) {
        notifySuccess(
          'Tracking sync started — metrics will update in a moment.',
        );
        void refetchProgress();
        return;
      }

      await refetchProgress();

      if (result.skipped && result.opensInferred === 0) {
        notifyError('Tracking sync already in progress. Try again shortly.');
        return;
      }

      const updates = [
        result.repliesDetected > 0
          ? `${result.repliesDetected} new ${result.repliesDetected === 1 ? 'reply' : 'replies'}`
          : null,
        result.opensInferred > 0
          ? `${result.opensInferred} inferred ${result.opensInferred === 1 ? 'open' : 'opens'}`
          : null,
        result.bouncesDetected > 0
          ? `${result.bouncesDetected} new ${result.bouncesDetected === 1 ? 'bounce' : 'bounces'}`
          : null,
      ].filter(Boolean);

      notifySuccess(
        updates.length > 0
          ? `Tracking synced — ${updates.join(', ')}`
          : 'Tracking synced — no new replies, opens, or bounces',
      );
    } catch {
      // error surfaced via syncError alert
    }
  }

  if (error && !isLoading) {
    return (
      <Stack spacing={3}>
        <SettingsNavButton href="/email/campaigns" label="Back to campaigns" />
        <Alert severity="error" className="rounded-2xl">
          {error}
        </Alert>
        <Card className="dashboard-panel rounded-2xl shadow-none">
          <CardContent className="px-6 py-14 text-center">
            <Typography variant="h6" className="font-bold">
              Campaign not found
            </Typography>
            <Typography variant="body2" color="text.secondary" className="mt-1">
              This campaign may have been removed or you may not have access to
              view it.
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <CampaignDetailHeader
        campaign={campaign}
        labels={labels}
        isLoading={isLoading}
        onSyncTracking={
          campaign?.status === 'draft' ? undefined : () => void handleSyncTracking()
        }
        isSyncingTracking={isSyncingTracking}
        canUpdate={canUpdateCampaigns}
        canDelete={canDeleteCampaigns}
        onContinueEditing={
          campaign?.status === 'draft'
            ? () => router.push(toOrgPath(`/email/campaigns/${campaignId}/edit`))
            : undefined
        }
        onDeleteDraft={
          campaign?.status === 'draft' ? () => setDeleteOpen(true) : undefined
        }
        isDeletingDraft={isDeleting}
        onOpenAdvanced={() => {
          setAdvancedSession((current) => current + 1);
          setAdvancedOpen(true);
        }}
      />

      {campaign?.status === 'draft' ? (
        <Alert severity="info" className="rounded-2xl">
          This campaign is still a draft. Continue editing to finish setup and
          schedule it, or delete it if you no longer need it.
        </Alert>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Metrics refresh every 15 seconds. Replies and bounces are also checked
          automatically every 2 minutes — use Sync tracking for immediate updates.
        </Typography>
      )}

      {syncError ? (
        <Alert severity="error" className="rounded-2xl">
          {syncError}
        </Alert>
      ) : null}

      <CampaignMetricsBar
        engagement={progress?.engagement}
        timeline={progress?.timeline}
        isLoading={isLoading || isProgressLoading}
      />

      {campaign ? (
        <Box>
          <CampaignDetailTabs campaign={campaign} labels={labels} />
        </Box>
      ) : isLoading ? (
        <Card className="dashboard-panel rounded-2xl shadow-none">
          <CardContent className="p-6">
            <Typography variant="body2" color="text.secondary">
              Loading campaign details…
            </Typography>
          </CardContent>
        </Card>
      ) : null}

      {campaign ? (
        <CampaignAdvancedFieldsDrawer
          mode="campaign"
          open={advancedOpen}
          onClose={() => setAdvancedOpen(false)}
          sessionKey={advancedSession}
          initialValues={advancedInitialValues}
          onSave={handleSaveAdvanced}
          isSaving={isUpdating}
        />
      ) : null}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete draft"
        description={
          <>
            Delete <strong>{campaign?.name ?? 'this campaign'}</strong> permanently?
            This action cannot be undone.
          </>
        }
        variant="warning"
        confirmLabel="Delete draft"
        isLoading={isDeleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void handleDeleteDraft()}
      />
    </Stack>
  );
}
