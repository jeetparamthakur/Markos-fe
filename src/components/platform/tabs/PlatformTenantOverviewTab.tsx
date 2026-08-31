'use client';

import type { ReactNode } from 'react';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  CapacityUsageChart,
  ModuleAdoptionChart,
  ResourceUsageChart,
} from '@/components/platform/tabs/PlatformTenantOverviewCharts';
import type { TenantDetailResponse } from '@/lib/api/platform';
import {
  formatLimitUsage,
  limitUsagePercent,
  ORG_MODULE_UI,
} from '@/lib/org-entitlements/module-ui';
import {
  getAreasForModule,
  getLimitsForModule,
  ORG_FEATURE_DEFINITIONS,
  ORG_MODULES,
  type OrgEntitlementsSnapshot,
  type OrgModule,
} from '@/lib/org-entitlements/types';
import { countModuleAreas } from '@/lib/org-entitlements/feature-ui';
import {
  buildTenantDashboardData,
  getTenantDashboardMeta,
  type TenantDashboardStat,
} from '@/lib/platform/tenant-dashboard';

interface PlatformTenantOverviewTabProps {
  tenant: TenantDetailResponse;
  snapshot: OrgEntitlementsSnapshot;
}

const STAT_ICONS: Record<
  TenantDashboardStat['tone'],
  typeof GroupsOutlinedIcon
> = {
  default: StorageOutlinedIcon,
  primary: GroupsOutlinedIcon,
  success: CheckCircleOutlinedIcon,
  warning: WarningAmberOutlinedIcon,
};

const STAT_ICON_CLASSES: Record<TenantDashboardStat['tone'], string> = {
  default: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
  primary: 'bg-primary-soft text-primary',
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  warning: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
};

function formatPlatformDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function DashboardStatCard({ stat }: { stat: TenantDashboardStat }) {
  const Icon = STAT_ICONS[stat.tone];

  return (
    <Card className="dashboard-panel surface-panel h-full rounded-2xl shadow-none">
      <CardContent className="p-5">
        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Box className={`rounded-2xl p-3 ${STAT_ICON_CLASSES[stat.tone]}`}>
            <Icon fontSize="small" />
          </Box>
          <Box className="min-w-0 flex-1">
            <Typography variant="body2" color="text.secondary">
              {stat.label}
            </Typography>
            <Typography
              variant="h4"
              className="mt-0.5 font-bold tracking-tight"
              sx={{ letterSpacing: '-0.02em' }}
            >
              {stat.value}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              className="mt-1 block leading-snug"
            >
              {stat.detail}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function ModuleHealthRow({
  orgModule,
  enabled,
  avgUsagePercent,
  totalUsed,
}: {
  orgModule: OrgModule;
  enabled: boolean;
  avgUsagePercent: number | null;
  totalUsed: number;
}) {
  const meta = ORG_MODULE_UI[orgModule];
  const Icon = meta.icon;

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      className="items-start sm:items-center sm:justify-between"
    >
      <Stack direction="row" spacing={1.5} className="min-w-0 items-center">
        <Box
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.accentClass}`}
        >
          <Icon sx={{ fontSize: 18 }} />
        </Box>
        <Box className="min-w-0">
          <Typography variant="body2" className="font-semibold">
            {meta.label}
          </Typography>
          <Typography variant="caption" color="text.secondary" className="block">
            {enabled
              ? `${totalUsed.toLocaleString()} resources tracked`
              : 'Module disabled'}
          </Typography>
        </Box>
      </Stack>
      <Stack spacing={0.75} className="w-full sm:w-48">
        {enabled && avgUsagePercent != null ? (
          <>
            <Stack direction="row" className="items-center justify-between">
              <Typography variant="caption" color="text.secondary">
                Avg. capacity
              </Typography>
              <Typography variant="caption" className="font-semibold">
                {avgUsagePercent}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={avgUsagePercent}
              color={avgUsagePercent >= 85 ? 'warning' : 'primary'}
              className="h-1.5 rounded-full"
            />
          </>
        ) : (
          <Chip
            size="small"
            label={enabled ? 'No caps set' : 'Disabled'}
            variant="outlined"
            color={enabled ? 'default' : 'warning'}
          />
        )}
      </Stack>
    </Stack>
  );
}

function ProfileRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={{ xs: 0.25, sm: 2 }}
      className="items-start sm:items-center sm:justify-between"
    >
      <Typography variant="body2" color="text.secondary" className="shrink-0">
        {label}
      </Typography>
      <Typography variant="body2" className="font-medium sm:text-right">
        {value}
      </Typography>
    </Stack>
  );
}

export default function PlatformTenantOverviewTab({
  tenant,
  snapshot,
}: PlatformTenantOverviewTabProps) {
  const dashboard = buildTenantDashboardData(tenant, snapshot);
  const { daysLabel } = getTenantDashboardMeta(tenant);
  const enabledCount = snapshot.enabledModules.length;

  return (
    <Stack spacing={3}>
      <Grid container spacing={2.5}>
        {dashboard.stats.map((stat) => (
          <Grid key={stat.key} size={{ xs: 12, sm: 6, lg: 3 }}>
            <DashboardStatCard stat={stat} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card className="dashboard-panel surface-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5 md:p-6">
              <ModuleAdoptionChart
                points={dashboard.moduleAdoption}
                enabledCount={enabledCount}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card className="dashboard-panel surface-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5 md:p-6">
              <ResourceUsageChart points={dashboard.resourceUsage} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
        <CardContent className="space-y-5 p-5 md:p-6">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            className="items-start sm:items-center sm:justify-between"
          >
            <Box>
              <Typography variant="subtitle1" className="font-semibold">
                Module health
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-0.5">
                Average capacity consumption per enabled product area.
              </Typography>
            </Box>
            <Chip
              icon={<SpeedOutlinedIcon />}
              label={`${enabledCount}/${ORG_MODULES.length} active`}
              variant="outlined"
              size="small"
            />
          </Stack>
          <Stack spacing={3} divider={<Box className="border-b border-border/60" />}>
            {dashboard.moduleSummaries.map((summary) => (
              <ModuleHealthRow
                key={summary.module}
                orgModule={summary.module}
                enabled={summary.enabled}
                avgUsagePercent={summary.avgUsagePercent}
                totalUsed={summary.totalUsed}
              />
            ))}
          </Stack>
        </CardContent>
      </Card>

      <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
        <CardContent className="space-y-5 p-5 md:p-6">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            className="items-start sm:items-center sm:justify-between"
          >
            <Box>
              <Typography variant="subtitle1" className="font-semibold">
                Product area adoption
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-0.5">
                Enabled sub-areas within each active module.
              </Typography>
            </Box>
            <Chip
              label={`${snapshot.enabledModules.reduce((total, orgModule) => {
                const counts = countModuleAreas(orgModule, snapshot.platformFeatures);
                return total + counts.enabled;
              }, 0)} areas active`}
              variant="outlined"
              size="small"
            />
          </Stack>
          <Stack spacing={3} divider={<Box className="border-b border-border/60" />}>
            {ORG_MODULES.map((orgModule) => {
              const meta = ORG_MODULE_UI[orgModule];
              const Icon = meta.icon;
              const enabled = snapshot.enabledModules.includes(orgModule);
              const areaCounts = countModuleAreas(orgModule, snapshot.platformFeatures);
              const areaKeys = getAreasForModule(orgModule);

              return (
                <Stack key={orgModule} spacing={2}>
                  <Stack direction="row" spacing={1.5} className="items-center">
                    <Box
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${meta.accentClass}`}
                    >
                      <Icon sx={{ fontSize: 16 }} />
                    </Box>
                    <Box className="min-w-0 flex-1">
                      <Typography variant="body2" className="font-semibold">
                        {meta.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {enabled
                          ? `${areaCounts.enabled}/${areaCounts.total} areas enabled`
                          : 'Module disabled'}
                      </Typography>
                    </Box>
                  </Stack>
                  {enabled ? (
                    <Stack direction="row" spacing={1} className="flex-wrap">
                      {areaKeys.map((featureKey) => {
                        const definition = ORG_FEATURE_DEFINITIONS[featureKey];
                        const isEnabled = snapshot.platformFeatures[featureKey];
                        return (
                          <Chip
                            key={featureKey}
                            size="small"
                            label={definition.label}
                            color={isEnabled ? 'success' : 'default'}
                            variant={isEnabled ? 'filled' : 'outlined'}
                          />
                        );
                      })}
                    </Stack>
                  ) : null}
                </Stack>
              );
            })}
          </Stack>
        </CardContent>
      </Card>

      <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
        <CardContent className="p-5 md:p-6">
          <CapacityUsageChart points={dashboard.capacityUsage} />
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card className="dashboard-panel surface-panel h-full rounded-2xl shadow-none">
            <CardContent className="space-y-4 p-5 md:p-6">
              <Typography variant="subtitle1" className="font-semibold">
                Limit breakdown
              </Typography>
              <Stack spacing={2.5}>
                {ORG_MODULES.map((orgModule) => {
                  const limits = getLimitsForModule(orgModule);
                  const enabled = snapshot.enabledModules.includes(orgModule);

                  return (
                    <Box key={orgModule}>
                      <Typography variant="body2" className="mb-2 font-semibold">
                        {ORG_MODULE_UI[orgModule].label}
                      </Typography>
                      {!enabled ? (
                        <Typography variant="body2" color="text.secondary">
                          Module disabled — usage not tracked.
                        </Typography>
                      ) : (
                        <Stack spacing={1.5}>
                          {orgModule === 'email' ? (
                            <Box className="rounded-xl border border-border/60 px-4 py-3">
                              <Stack
                                direction="row"
                                spacing={2}
                                className="items-center justify-between"
                              >
                                <Typography variant="body2" className="font-medium">
                                  {ORG_FEATURE_DEFINITIONS['email.deliverability'].label}
                                </Typography>
                                <Chip
                                  size="small"
                                  label={
                                    snapshot.platformFeatures['email.deliverability']
                                      ? 'Enabled'
                                      : 'Disabled'
                                  }
                                  color={
                                    snapshot.platformFeatures['email.deliverability']
                                      ? 'success'
                                      : 'default'
                                  }
                                  variant={
                                    snapshot.platformFeatures['email.deliverability']
                                      ? 'filled'
                                      : 'outlined'
                                  }
                                />
                              </Stack>
                            </Box>
                          ) : null}
                          {limits.map((definition) => {
                            const usage = snapshot.limits[definition.key];
                            const progressValue = limitUsagePercent(
                              usage.used,
                              usage.effective,
                            );
                            const isNearLimit =
                              usage.effective != null &&
                              usage.effective > 0 &&
                              usage.used / usage.effective >= 0.85;

                            return (
                              <Box
                                key={definition.key}
                                className="rounded-xl border border-border/60 px-4 py-3"
                              >
                                <Stack spacing={1}>
                                  <Stack
                                    direction="row"
                                    spacing={2}
                                    className="items-center justify-between"
                                  >
                                    <Typography variant="body2" className="font-medium">
                                      {definition.label}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      {formatLimitUsage(usage.used, usage.effective)}
                                    </Typography>
                                  </Stack>
                                  {usage.effective != null ? (
                                    <LinearProgress
                                      variant="determinate"
                                      value={progressValue}
                                      color={isNearLimit ? 'warning' : 'primary'}
                                      className="h-1.5 rounded-full"
                                    />
                                  ) : null}
                                </Stack>
                              </Box>
                            );
                          })}
                        </Stack>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card className="dashboard-panel surface-panel h-full rounded-2xl shadow-none">
            <CardContent className="space-y-4 p-5 md:p-6">
              <Typography variant="subtitle1" className="font-semibold">
                Organization profile
              </Typography>
              <Stack spacing={2.5}>
                <ProfileRow label="Legal name" value={tenant.name} />
                <ProfileRow
                  label="Workspace URL"
                  value={
                    <Stack direction="row" spacing={0.75} className="items-center">
                      <LinkOutlinedIcon sx={{ fontSize: 16 }} color="action" />
                      <span>/{tenant.slug}</span>
                    </Stack>
                  }
                />
                <ProfileRow
                  label="Status"
                  value={
                    <Chip
                      size="small"
                      label={tenant.status === 'active' ? 'Active' : 'Suspended'}
                      color={tenant.status === 'active' ? 'success' : 'warning'}
                    />
                  }
                />
                <ProfileRow
                  label="Team size"
                  value={
                    <Stack direction="row" spacing={0.75} className="items-center">
                      <GroupsOutlinedIcon sx={{ fontSize: 16 }} color="action" />
                      <span>{tenant.memberCount.toLocaleString()} members</span>
                    </Stack>
                  }
                />
                <ProfileRow
                  label="Registered"
                  value={
                    <Stack direction="row" spacing={0.75} className="items-center">
                      <CalendarTodayOutlinedIcon sx={{ fontSize: 16 }} color="action" />
                      <span>{formatPlatformDate(tenant.createdAt)}</span>
                    </Stack>
                  }
                />
                <ProfileRow label="Tenure" value={daysLabel} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
