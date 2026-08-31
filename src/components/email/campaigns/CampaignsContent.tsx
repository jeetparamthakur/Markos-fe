'use client';

import AdsClickOutlinedIcon from '@mui/icons-material/AdsClickOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import DataTable from '@/components/data-table/DataTable';
import CampaignPipelineBoard from '@/components/email/campaigns/pipeline/CampaignPipelineBoard';
import CampaignPipelineFilters from '@/components/email/campaigns/pipeline/CampaignPipelineFilters';
import CampaignRowActions from '@/components/email/campaigns/CampaignRowActions';
import CampaignsToolbar from '@/components/email/campaigns/pipeline/CampaignsToolbar';
import { useCampaignActions } from '@/hooks/useCampaignActions';
import { useCampaignOverviewMetrics } from '@/hooks/useCampaignOverviewMetrics';
import { useContactLists } from '@/hooks/useContactLists';
import { useEmailCampaigns, useDeleteEmailCampaign } from '@/hooks/useEmailCampaigns';
import { useEmailConfigOptions } from '@/hooks/useEmailConfigOptions';
import { useManualLists } from '@/hooks/useManualLists';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useNotify } from '@/hooks/useNotify';
import { useOrgPath } from '@/hooks/useOrgPath';
import { getApiErrorMessage } from '@/lib/api';
import { formatMetricValue } from '@/lib/email/analytics/types';
import {
  buildCampaignPipelineBoardKey,
  buildCampaignPipelineFilterFields,
  filterCampaignsByPipelineFilters,
  getActivePipelineFilters,
  splitCampaignPipelineFilterFields,
} from '@/lib/email/campaigns/pipeline-filter-config';
import {
  CAMPAIGN_VIEW_MODE_STORAGE_KEY,
  filterCampaignsBySearch,
} from '@/lib/email/campaigns/pipeline-config';
import { formatStatusLabel } from '@/lib/email/campaigns/detail-utils';
import { getManualCampaignStatusTransitionError } from '@/lib/email/campaigns/status-transitions';
import { computeEmailCampaignStats, getCampaignSubject } from '@/lib/email/campaigns/stats';
import type {
  CampaignViewMode,
  EmailCampaign,
  EmailCampaignStatus,
} from '@/lib/email/campaigns/types';

const statusColor: Record<
  EmailCampaignStatus,
  'default' | 'success' | 'warning' | 'info' | 'error'
> = {
  draft: 'default',
  scheduled: 'info',
  sending: 'warning',
  sent: 'success',
  failed: 'error',
  paused: 'warning',
  stopped: 'error',
};

function readStoredViewMode(): CampaignViewMode {
  if (typeof window === 'undefined') {
    return 'table';
  }

  const stored = window.localStorage.getItem(CAMPAIGN_VIEW_MODE_STORAGE_KEY);
  return stored === 'pipeline' ? 'pipeline' : 'table';
}

function formatDate(value: string | null): string {
  if (!value) {
    return '—';
  }

  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCount(value: number): string {
  return value.toLocaleString();
}

function computeSentPercent(sent: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return Math.round((sent / total) * 100);
}

const SENT_CAMPAIGN_STATUSES = new Set<EmailCampaignStatus>([
  'sending',
  'sent',
  'paused',
  'stopped',
]);

function formatStepCount(campaign: EmailCampaign): string {
  return formatCount(campaign.steps.length);
}

export default function CampaignsContent() {
  const router = useRouter();
  const toOrgPath = useOrgPath();
  const { notifyError } = useNotify();
  const canUpdateCampaigns = useHasPermission('email-campaigns:update');
  const canDeleteCampaigns = useHasPermission('email-campaigns:delete');
  const { campaigns, isLoading, updateCampaignStatus, refetch } = useEmailCampaigns();
  const { deleteCampaign, isDeleting: isDeletingCampaign } = useDeleteEmailCampaign();
  const { lists: contactLists } = useContactLists();
  const { lists: manualLists } = useManualLists();
  const { options: brandOptions } = useEmailConfigOptions('brand');
  const { options: typeOptions } = useEmailConfigOptions('campaign-type');
  const { options: regionOptions } = useEmailConfigOptions('region');
  const {
    totalSent,
    deliverability,
    openRate,
    ctr,
    isLoading: isMetricsLoading,
  } = useCampaignOverviewMetrics();
  const [viewMode, setViewMode] = useState<CampaignViewMode>(() =>
    readStoredViewMode(),
  );
  const [search, setSearch] = useState('');
  const [pipelineFilters, setPipelineFilters] = useState<Record<string, string>>(
    {},
  );

  useEffect(() => {
    window.localStorage.setItem(CAMPAIGN_VIEW_MODE_STORAGE_KEY, viewMode);
  }, [viewMode]);

  const campaignStats = useMemo(
    () => computeEmailCampaignStats(campaigns),
    [campaigns],
  );

  const searchedCampaigns = useMemo(
    () => filterCampaignsBySearch(campaigns, search),
    [campaigns, search],
  );

  const activePipelineFilters = useMemo(
    () => getActivePipelineFilters(pipelineFilters),
    [pipelineFilters],
  );

  const pipelineFilteredCampaigns = useMemo(
    () =>
      filterCampaignsByPipelineFilters(searchedCampaigns, activePipelineFilters),
    [searchedCampaigns, activePipelineFilters],
  );

  const audienceLists = useMemo(
    () => [
      ...contactLists.map((list) => ({ id: list.id, name: list.name })),
      ...manualLists.map((list) => ({ id: list.id, name: list.name })),
    ],
    [contactLists, manualLists],
  );

  const pipelineFilterFields = useMemo(
    () =>
      buildCampaignPipelineFilterFields({
        brandOptions,
        typeOptions,
        regionOptions,
        audienceLists,
      }),
    [brandOptions, typeOptions, regionOptions, audienceLists],
  );

  const { primary: primaryPipelineFields, secondary: secondaryPipelineFields } =
    useMemo(
      () => splitCampaignPipelineFilterFields(pipelineFilterFields),
      [pipelineFilterFields],
    );

  const displayedTotal = searchedCampaigns.length;
  const pipelineDisplayedTotal = pipelineFilteredCampaigns.length;
  const pipelineBoardKey = buildCampaignPipelineBoardKey(
    search,
    activePipelineFilters,
  );
  const hasActivePipelineFilters =
    Object.keys(activePipelineFilters).length > 0;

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

  const brandLabelById = useMemo(() => {
    const labels = new Map<string, string>();

    for (const option of brandOptions) {
      labels.set(option.id, option.label);
    }

    return labels;
  }, [brandOptions]);

  const sentCampaigns = useMemo(
    () =>
      campaigns.filter((campaign) => SENT_CAMPAIGN_STATUSES.has(campaign.status))
        .length,
    [campaigns],
  );

  const statsLoading = isLoading || isMetricsLoading;

  const stats = useMemo(
    () => [
      {
        key: 'total',
        label: 'Total campaigns',
        value: campaignStats.total.toString(),
        icon: EmailOutlinedIcon,
        trend: 'Across all statuses',
      },
      {
        key: 'totalSent',
        label: 'Total sent',
        value: formatCount(totalSent),
        icon: SendOutlinedIcon,
        trend: `${computeSentPercent(sentCampaigns, campaignStats.total)}% of ${campaignStats.total} campaigns`,
      },
      {
        key: 'deliverability',
        label: 'Deliverability',
        value: formatMetricValue(deliverability, 'percent'),
        icon: MarkEmailReadOutlinedIcon,
        trend: 'Delivered vs bounced',
      },
      {
        key: 'openRate',
        label: 'Open rate',
        value: formatMetricValue(openRate, 'percent'),
        icon: VisibilityOutlinedIcon,
        trend: 'Opened vs sent',
      },
      {
        key: 'ctr',
        label: 'CTR',
        value: formatMetricValue(ctr, 'percent'),
        icon: AdsClickOutlinedIcon,
        trend: 'Clicked vs sent',
      },
    ] as const,
    [campaignStats.total, totalSent, sentCampaigns, deliverability, openRate, ctr],
  );

  const handleOpenCampaign = useCallback(
    (campaign: EmailCampaign) => {
      router.push(toOrgPath(`/email/campaigns/${campaign.id}`));
    },
    [router, toOrgPath],
  );

  const handleDeleteDraft = useCallback(
    async (campaignId: string) => {
      try {
        await deleteCampaign(campaignId);
        await refetch();
      } catch (error) {
        notifyError(
          getApiErrorMessage(error, 'Unable to delete this draft. Please try again.'),
        );
      }
    },
    [deleteCampaign, notifyError, refetch],
  );

  const handleMoveCampaign = useCallback(
    async (
      campaign: EmailCampaign,
      fromStatus: EmailCampaignStatus,
      toStatus: EmailCampaignStatus,
    ) => {
      const transitionError = getManualCampaignStatusTransitionError(
        fromStatus,
        toStatus,
      );

      if (transitionError) {
        notifyError(transitionError);
        throw new Error(transitionError);
      }

      try {
        await updateCampaignStatus(campaign.id, toStatus);
      } catch (error) {
        notifyError(getApiErrorMessage(error, 'Failed to update campaign status'));
        throw error;
      }
    },
    [notifyError, updateCampaignStatus],
  );

  const handleMoveRejected = useCallback(
    (message: string) => {
      notifyError(message);
    },
    [notifyError],
  );

  function handlePipelineFilterChange(key: string, value: string) {
    setPipelineFilters((current) => ({ ...current, [key]: value }));
  }

  function handlePipelineSecondaryFiltersApply(
    secondaryFilters: Record<string, string>,
  ) {
    setPipelineFilters((current) => {
      const secondaryKeys = new Set<string>(
        secondaryPipelineFields.map((field) => field.key),
      );
      const preserved = Object.fromEntries(
        Object.entries(current).filter(([key]) => !secondaryKeys.has(key)),
      );

      return { ...preserved, ...secondaryFilters };
    });
  }

  function handleClearPipelineFilters() {
    setPipelineFilters({});
  }

  const {
    pauseCampaign,
    stopCampaign,
    resumeCampaign,
    isUpdating: isUpdatingCampaignActions,
  } = useCampaignActions({
    onSuccess: async () => {
      await refetch();
    },
  });

  return (
    <Stack spacing={3}>
      <Grid container spacing={2.5}>
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Grid key={stat.key} size={{ xs: 12, sm: 6, lg: 4, xl: 2.4 }}>
              <Card className="dashboard-stat-card h-full rounded-[24px] shadow-none">
                <CardContent className="p-5">
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
                    <Box className="rounded-2xl bg-primary-soft p-3 text-primary">
                      <Icon />
                    </Box>
                    <Box className="min-w-0 flex-1">
                      <Typography variant="body2" color="text.secondary">
                        {stat.label}
                      </Typography>
                      {statsLoading ? (
                        <>
                          <Skeleton width={80} height={36} className="mt-1" />
                          <Skeleton width="70%" height={16} className="mt-1.5" />
                        </>
                      ) : (
                        <>
                          <Typography variant="h4" className="mt-0.5 font-bold">
                            {stat.value}
                          </Typography>
                          <Typography
                            variant="caption"
                            className="email-stat-trend mt-1 block text-primary"
                          >
                            {stat.trend}
                          </Typography>
                        </>
                      )}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-4 md:p-6">
          <Box className="mb-4">
            <Typography variant="h6" className="font-bold">
              All campaigns
            </Typography>
            <Typography variant="body2" color="text.secondary" className="mt-1">
              Search, filter, and manage your email campaigns.
            </Typography>
          </Box>

          <Stack spacing={2.5} className="mb-5">
            <CampaignsToolbar
              viewMode={viewMode}
              search={search}
              total={displayedTotal}
              filteredTotal={
                viewMode === 'pipeline' ? pipelineDisplayedTotal : undefined
              }
              onViewModeChange={setViewMode}
              onSearchChange={setSearch}
            />

            {viewMode === 'pipeline' ? (
              <CampaignPipelineFilters
                filters={pipelineFilters}
                primaryFields={primaryPipelineFields}
                secondaryFields={secondaryPipelineFields}
                onFilterChange={handlePipelineFilterChange}
                onSecondaryFiltersApply={handlePipelineSecondaryFiltersApply}
                onClearAllFilters={handleClearPipelineFilters}
              />
            ) : null}
          </Stack>

          {viewMode === 'table' ? (
            <DataTable<EmailCampaign>
              tableId="email-campaigns"
              rows={searchedCampaigns}
              getRowId={(row) => row.id}
              isLoading={isLoading}
              onRowClick={(row) =>
                router.push(toOrgPath(`/email/campaigns/${row.id}`))
              }
              excludeFields={[
                'id',
                'goal',
                'campaignTypeId',
                'regionId',
                'audienceListType',
                'steps',
                'mailboxSenders',
                'updatedAt',
                'pausedUntil',
                'statusBeforePause',
              ]}
              emptyMessage="No email campaigns yet. Create your first campaign to get started."
              noResultsMessage="No campaigns match your search. Try a different term."
              enableSearch={false}
              columnOverrides={{
                name: { label: 'Campaign' },
                brandId: {
                  label: 'Product',
                  render: (row) =>
                    row.brandId
                      ? (brandLabelById.get(row.brandId) ?? 'Unknown product')
                      : '—',
                },
                status: {
                  label: 'Status',
                  render: (row) => (
                    <Stack spacing={0.25}>
                      <Chip
                        label={formatStatusLabel(row.status)}
                        color={statusColor[row.status]}
                        size="small"
                        className="rounded-lg capitalize"
                      />
                      {row.status === 'paused' && row.pausedUntil ? (
                        <Typography variant="caption" color="text.secondary">
                          until {formatDate(row.pausedUntil)}
                        </Typography>
                      ) : null}
                    </Stack>
                  ),
                },
                steps: {
                  label: 'Sequence',
                  render: (row) => (
                    <Stack spacing={0.25}>
                      <Typography variant="body2">
                        {formatStepCount(row)} emails
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {getCampaignSubject(row)}
                      </Typography>
                    </Stack>
                  ),
                },
                createdAt: {
                  label: 'Created',
                  render: (row) => formatDate(row.createdAt),
                },
                audienceListId: {
                  label: 'Audience list',
                  render: (row) =>
                    row.audienceListId
                      ? (listNameById.get(row.audienceListId) ?? 'Unknown list')
                      : '—',
                },
              }}
              rowActions={
                canUpdateCampaigns || canDeleteCampaigns
                  ? (row) => (
                      <CampaignRowActions
                        campaign={row}
                        isUpdating={isUpdatingCampaignActions}
                        isDeleting={isDeletingCampaign}
                        onOpen={handleOpenCampaign}
                        onPause={pauseCampaign}
                        onStop={stopCampaign}
                        onResume={resumeCampaign}
                        onDeleteDraft={
                          canDeleteCampaigns ? handleDeleteDraft : undefined
                        }
                      />
                    )
                  : undefined
              }
            />
          ) : (
            <CampaignPipelineBoard
              key={pipelineBoardKey}
              campaigns={pipelineFilteredCampaigns}
              canDrag={canUpdateCampaigns}
              hasActiveFilters={hasActivePipelineFilters || search.trim().length > 0}
              onMoveCampaign={handleMoveCampaign}
              onMoveRejected={handleMoveRejected}
              onOpenCampaign={handleOpenCampaign}
            />
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
