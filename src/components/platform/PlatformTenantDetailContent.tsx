'use client';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState, type SyntheticEvent } from 'react';
import PlatformTenantEntitlementsEditor from '@/components/platform/PlatformTenantEntitlementsEditor';
import PlatformPageHeader from '@/components/platform/PlatformPageHeader';
import DetailSkeleton from '@/components/platform/PlatformTenantDetailSkeleton';
import PlatformTenantOverviewTab from '@/components/platform/tabs/PlatformTenantOverviewTab';
import PlatformTenantSubscriptionTab from '@/components/platform/tabs/PlatformTenantSubscriptionTab';
import { useApiQuery, invalidateQueriesByPrefix } from '@/hooks/api';
import {
  getPlatformTenantEntitlements,
  getTenant,
  startImpersonation,
} from '@/lib/api/platform';
import { setViewOrgCookie } from '@/lib/platform/impersonation-cookie';

type TenantDetailTab = 'overview' | 'access' | 'subscription';

const TAB_IDS: TenantDetailTab[] = ['overview', 'access', 'subscription'];

const TAB_LABELS: Record<TenantDetailTab, string> = {
  overview: 'Overview',
  access: 'Manage Access',
  subscription: 'Subscription',
};

function parseTab(value: string | null): TenantDetailTab {
  if (value && TAB_IDS.includes(value as TenantDetailTab)) {
    return value as TenantDetailTab;
  }

  return 'overview';
}

interface PlatformTenantDetailContentProps {
  tenantId: string;
}

export default function PlatformTenantDetailContent({
  tenantId,
}: PlatformTenantDetailContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = useMemo(
    () => parseTab(searchParams.get('tab')),
    [searchParams],
  );

  const [isEntering, setIsEntering] = useState(false);
  const [enterError, setEnterError] = useState<string | null>(null);

  const tenantQuery = useApiQuery(`platform.tenant.${tenantId}`, () =>
    getTenant(tenantId),
  );
  const entitlementsQuery = useApiQuery(
    `platform.tenant.${tenantId}.entitlements`,
    () => getPlatformTenantEntitlements(tenantId),
  );

  const isLoading = tenantQuery.isLoading || entitlementsQuery.isLoading;
  const loadError = tenantQuery.error ?? entitlementsQuery.error;

  const handleTabChange = useCallback(
    (_event: SyntheticEvent, value: TenantDetailTab) => {
      const params = new URLSearchParams(searchParams.toString());

      if (value === 'overview') {
        params.delete('tab');
      } else {
        params.set('tab', value);
      }

      const query = params.toString();
      router.replace(
        query ? `/platform/tenants/${tenantId}?${query}` : `/platform/tenants/${tenantId}`,
        { scroll: false },
      );
    },
    [router, searchParams, tenantId],
  );

  const handleEnterOrg = useCallback(async () => {
    if (!tenantQuery.data) {
      return;
    }

    setIsEntering(true);
    setEnterError(null);

    try {
      const response = await startImpersonation(tenantQuery.data.id);

      setViewOrgCookie({
        organizationId: response.organizationId,
        slug: response.slug,
        name: response.name,
        status: response.status,
      });

      invalidateQueriesByPrefix('auth.session');
      router.push(`/${response.slug}`);
      router.refresh();
    } catch (error) {
      setEnterError(
        error instanceof Error ? error.message : 'Unable to enter this organization',
      );
    } finally {
      setIsEntering(false);
    }
  }, [router, tenantQuery.data]);

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (loadError || !tenantQuery.data || !entitlementsQuery.data) {
    return (
      <Alert
        severity="error"
        className="rounded-2xl"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => {
              void tenantQuery.refetch();
              void entitlementsQuery.refetch();
            }}
          >
            Retry
          </Button>
        }
      >
        {loadError ?? 'Unable to load organization'}
      </Alert>
    );
  }

  const tenant = tenantQuery.data;
  const snapshot = entitlementsQuery.data;

  return (
    <Box className="platform-chrome dashboard-chrome-x w-full">
      <Stack spacing={3}>
        <Link
          href="/platform/tenants"
          className="inline-flex w-fit items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/50 px-3 py-2 no-underline backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-primary-soft dark:border-slate-700/70 dark:bg-slate-900/50"
        >
          <Box className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <ArrowBackOutlinedIcon sx={{ fontSize: 18 }} />
          </Box>
          <Typography
            variant="body2"
            component="span"
            className="font-semibold text-text-secondary"
          >
            Back to organizations
          </Typography>
        </Link>

        {enterError ? (
          <Alert severity="error" onClose={() => setEnterError(null)}>
            {enterError}
          </Alert>
        ) : null}

        <PlatformPageHeader
          overline="Organization"
          title={tenant.name}
          description="View organization details, manage module access on the Access tab, and plan or billing documents on Subscription."
          actions={
            <Stack direction="row" spacing={1} className="flex-wrap items-center">
              <Stack direction="row" spacing={1} className="flex-wrap">
                <Chip
                  size="small"
                  label={tenant.status === 'active' ? 'Active' : 'Suspended'}
                  color={tenant.status === 'active' ? 'success' : 'warning'}
                />
                <Chip
                  size="small"
                  icon={<GroupsOutlinedIcon />}
                  label={`${tenant.memberCount} members`}
                  variant="outlined"
                />
                <Chip
                  size="small"
                  icon={<LinkOutlinedIcon />}
                  label={`/${tenant.slug}`}
                  variant="outlined"
                />
              </Stack>
              <Button
                variant="contained"
                startIcon={<LoginRoundedIcon fontSize="small" />}
                disabled={isEntering || tenant.status === 'suspended'}
                onClick={() => void handleEnterOrg()}
              >
                {isEntering ? 'Entering…' : 'Enter org'}
              </Button>
            </Stack>
          }
        />

        <Box>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            className="mb-4 border-b border-surface-border"
          >
            {TAB_IDS.map((tabId) => (
              <Tab
                key={tabId}
                value={tabId}
                label={TAB_LABELS[tabId]}
                className="min-h-12 font-semibold normal-case"
              />
            ))}
          </Tabs>

          <Box role="tabpanel">
            {activeTab === 'overview' ? (
              <PlatformTenantOverviewTab tenant={tenant} snapshot={snapshot} />
            ) : null}
            {activeTab === 'access' ? (
              <PlatformTenantEntitlementsEditor
                key={tenantId}
                tenant={tenant}
                initialSnapshot={snapshot}
                onSaved={() => {
                  void entitlementsQuery.refetch();
                }}
              />
            ) : null}
            {activeTab === 'subscription' ? (
              <PlatformTenantSubscriptionTab
                tenantId={tenantId}
                tenant={tenant}
                entitlementsSnapshot={snapshot}
              />
            ) : null}
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}
