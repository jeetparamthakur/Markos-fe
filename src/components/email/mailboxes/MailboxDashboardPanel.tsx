'use client';

import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { SvgIconComponent } from '@mui/icons-material';
import { useMemo } from 'react';
import {
  ConnectionHealthChart,
  FeatureAdoptionChart,
  FleetCapacityChart,
  ProviderMixChart,
  SendUsageByMailboxChart,
} from '@/components/email/mailboxes/MailboxDashboardCharts';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import {
  buildConnectionHealthPoints,
  buildFeatureAdoptionPoints,
  buildFleetCapacityPoints,
  buildMailboxDashboardStats,
  buildProviderDistributionPoints,
  buildSendUsageByMailboxPoints,
  computeMailboxDashboardMetrics,
  getCapacityUtilization,
  type MailboxDashboardStat,
} from '@/lib/email/mailbox-dashboard-metrics';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

const STAT_ICONS: Record<MailboxDashboardStat['tone'], SvgIconComponent> = {
  default: SendOutlinedIcon,
  primary: MailOutlineOutlinedIcon,
  success: CheckCircleOutlineOutlinedIcon,
  warning: WarningAmberOutlinedIcon,
};

const STAT_ICON_CLASSES: Record<MailboxDashboardStat['tone'], string> = {
  default: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  primary: 'bg-primary-soft text-primary',
  success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
};

function StatCardSkeleton() {
  return (
    <Card className="dashboard-panel h-full rounded-2xl shadow-none">
      <CardContent className="p-5">
        <Stack direction="row" spacing={2}>
          <Skeleton variant="rounded" width={44} height={44} className="rounded-2xl" />
          <Box className="flex-1">
            <Skeleton width="55%" height={18} />
            <Skeleton width="35%" height={36} className="mt-1" />
            <Skeleton width="80%" height={14} className="mt-1.5" />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function ChartCardSkeleton({ height = 320 }: { height?: number }) {
  return (
    <Card className="dashboard-panel h-full rounded-2xl shadow-none">
      <CardContent className="p-5">
        <Skeleton width="40%" height={24} />
        <Skeleton width="65%" height={16} className="mt-1" />
        <Skeleton variant="rounded" height={height - 80} className="mt-4 rounded-xl" />
      </CardContent>
    </Card>
  );
}

function DashboardStatCard({
  stat,
  onAttentionClick,
}: {
  stat: MailboxDashboardStat;
  onAttentionClick?: () => void;
}) {
  const Icon = STAT_ICONS[stat.tone];
  const isClickable = stat.key === 'attention' && Boolean(onAttentionClick);

  return (
    <Card
      className={`dashboard-panel h-full rounded-2xl shadow-none ${
        isClickable ? 'cursor-pointer transition-shadow hover:shadow-md' : ''
      }`}
      onClick={isClickable ? onAttentionClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onAttentionClick?.();
              }
            }
          : undefined
      }
    >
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
              {isClickable ? ' · Click to filter' : ''}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

interface MailboxDashboardPanelProps {
  mailboxes: SenderMailbox[];
  isLoading: boolean;
  onShowAttention?: () => void;
}

export default function MailboxDashboardPanel({
  mailboxes,
  isLoading,
  onShowAttention,
}: MailboxDashboardPanelProps) {
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');

  const metrics = useMemo(
    () => computeMailboxDashboardMetrics(mailboxes),
    [mailboxes],
  );

  const stats = useMemo(() => buildMailboxDashboardStats(metrics), [metrics]);
  const utilization = getCapacityUtilization(metrics);
  const utilizationColor =
    utilization >= 100 ? 'error' : utilization >= 80 ? 'warning' : 'success';

  const providerPoints = useMemo(
    () => buildProviderDistributionPoints(mailboxes),
    [mailboxes],
  );
  const healthPoints = useMemo(
    () => buildConnectionHealthPoints(mailboxes),
    [mailboxes],
  );
  const capacityPoints = useMemo(
    () => buildFleetCapacityPoints(metrics),
    [metrics],
  );
  const usagePoints = useMemo(
    () => buildSendUsageByMailboxPoints(mailboxes),
    [mailboxes],
  );
  const featurePoints = useMemo(
    () => buildFeatureAdoptionPoints(metrics, deliverabilityFeatureEnabled),
    [metrics, deliverabilityFeatureEnabled],
  );

  if (isLoading) {
    return (
      <Stack spacing={2.5} className="mailbox-dashboard-panel">
        <Grid container spacing={2}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, xl: 3 }}>
              <StatCardSkeleton />
            </Grid>
          ))}
        </Grid>
        <Grid container spacing={2}>
          {Array.from({ length: 3 }).map((_, index) => (
            <Grid key={index} size={{ xs: 12, lg: 4 }}>
              <ChartCardSkeleton />
            </Grid>
          ))}
        </Grid>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <ChartCardSkeleton height={360} />
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <ChartCardSkeleton />
          </Grid>
        </Grid>
      </Stack>
    );
  }

  if (mailboxes.length === 0) {
    return null;
  }

  return (
    <Stack spacing={2.5} className="mailbox-dashboard-panel">
      <Grid container spacing={2}>
        {stats.map((stat) => (
          <Grid key={stat.key} size={{ xs: 12, sm: 6, xl: 3 }}>
            <DashboardStatCard
              stat={stat}
              onAttentionClick={
                stat.key === 'attention' && metrics.needsAttention > 0
                  ? onShowAttention
                  : undefined
              }
            />
          </Grid>
        ))}
      </Grid>

      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-5">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Box className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <SendOutlinedIcon fontSize="small" />
              </Box>
              <Box>
                <Typography variant="subtitle1" className="font-semibold">
                  Fleet utilization today
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {metrics.dailySendsUsed.toLocaleString()} of{' '}
                  {metrics.dailySendCapacity.toLocaleString()} sends used across{' '}
                  {metrics.total} mailbox{metrics.total === 1 ? '' : 'es'}
                </Typography>
              </Box>
            </Stack>
            <Box className="w-full sm:w-72">
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                className="mb-1"
              >
                <Typography variant="caption" color="text.secondary">
                  Capacity used
                </Typography>
                <Typography variant="caption" className="font-bold tabular-nums">
                  {utilization}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={Math.min(utilization, 100)}
                color={utilizationColor}
                className="h-2.5 rounded-full"
              />
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card className="dashboard-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5">
              <ProviderMixChart points={providerPoints} />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card className="dashboard-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5">
              <ConnectionHealthChart points={healthPoints} />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card className="dashboard-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5">
              <FleetCapacityChart points={capacityPoints} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card className="dashboard-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5">
              <SendUsageByMailboxChart points={usagePoints} />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card className="dashboard-panel h-full rounded-2xl shadow-none">
            <CardContent className="p-5">
              <FeatureAdoptionChart points={featurePoints} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
