'use client';

import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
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
import type { ReactNode } from 'react';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import {
  getCapacityUtilization,
  type MailboxDashboardMetrics,
} from '@/lib/email/mailbox-dashboard-metrics';

interface MetricItem {
  key: keyof MailboxDashboardMetrics;
  label: string;
  icon: ReactNode;
  iconClassName: string;
  valueClassName?: string;
  format?: (value: number, metrics: MailboxDashboardMetrics) => string;
  hidden?: (metrics: MailboxDashboardMetrics) => boolean;
}

const METRICS: MetricItem[] = [
  {
    key: 'total',
    label: 'Total mailboxes',
    icon: <MailOutlineOutlinedIcon fontSize="small" />,
    iconClassName: 'bg-primary-soft text-primary',
    valueClassName: 'text-foreground',
  },
  {
    key: 'active',
    label: 'Active senders',
    icon: <CheckCircleOutlineOutlinedIcon fontSize="small" />,
    iconClassName: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    valueClassName: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    key: 'connected',
    label: 'Connected',
    icon: <CheckCircleOutlineOutlinedIcon fontSize="small" />,
    iconClassName: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    valueClassName: 'text-sky-600 dark:text-sky-400',
  },
  {
    key: 'needsAttention',
    label: 'Need attention',
    icon: <WarningAmberOutlinedIcon fontSize="small" />,
    iconClassName: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    valueClassName: 'text-amber-600 dark:text-amber-400',
    hidden: (metrics) => metrics.needsAttention === 0,
  },
  {
    key: 'warmupEnabled',
    label: 'Warmup enabled',
    icon: <LocalFireDepartmentOutlinedIcon fontSize="small" />,
    iconClassName: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    valueClassName: 'text-orange-600 dark:text-orange-400',
    hidden: (metrics) => metrics.warmupEnabled === 0,
  },
  {
    key: 'deliverabilityEnabled',
    label: 'Deliverability on',
    icon: <MarkEmailReadOutlinedIcon fontSize="small" />,
    iconClassName: 'bg-primary-soft text-primary',
    valueClassName: 'text-primary',
    hidden: (metrics) => metrics.deliverabilityEnabled === 0,
  },
];

interface MailboxDashboardMetricsProps {
  metrics: MailboxDashboardMetrics;
  isLoading: boolean;
}

function MetricCardSkeleton() {
  return (
    <Card className="dashboard-stat-card h-full rounded-2xl shadow-none">
      <CardContent className="p-4">
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
          <Skeleton variant="rounded" width={36} height={36} className="rounded-xl" />
          <Box className="min-w-0 flex-1">
            <Skeleton width="60%" height={16} />
            <Skeleton width="35%" height={28} className="mt-1" />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function MailboxDashboardMetricsBar({
  metrics,
  isLoading,
}: MailboxDashboardMetricsProps) {
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');
  const utilization = getCapacityUtilization(metrics);
  const utilizationColor =
    utilization >= 100 ? 'error' : utilization >= 80 ? 'warning' : 'success';

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Grid container spacing={2}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Grid key={index} size={{ xs: 6, sm: 4, md: 3 }}>
              <MetricCardSkeleton />
            </Grid>
          ))}
        </Grid>
        <Skeleton variant="rounded" height={72} className="rounded-2xl" />
      </Stack>
    );
  }

  const visibleMetrics = METRICS.filter((metric) => {
    if (metric.key === 'deliverabilityEnabled' && !deliverabilityFeatureEnabled) {
      return false;
    }

    return !metric.hidden?.(metrics);
  });

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        {visibleMetrics.map((metric) => {
          const rawValue = metrics[metric.key];
          const displayValue =
            metric.format?.(rawValue, metrics) ?? rawValue.toLocaleString();

          return (
            <Grid key={metric.key} size={{ xs: 6, sm: 4, md: 3 }}>
              <Card className="dashboard-stat-card h-full rounded-2xl shadow-none">
                <CardContent className="p-4">
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                    <Box
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${metric.iconClassName}`}
                      aria-hidden
                    >
                      {metric.icon}
                    </Box>
                    <Stack spacing={0.25} className="min-w-0">
                      <Typography variant="caption" color="text.secondary">
                        {metric.label}
                      </Typography>
                      <Typography
                        variant="h6"
                        className={`truncate font-bold tracking-tight ${metric.valueClassName ?? ''}`}
                        sx={{ letterSpacing: '-0.02em' }}
                      >
                        {displayValue}
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {metrics.total > 0 ? (
        <Card className="dashboard-stat-card rounded-2xl shadow-none">
          <CardContent className="p-4">
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Box className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <SendOutlinedIcon fontSize="small" />
                </Box>
                <Stack spacing={0.25}>
                  <Typography variant="body2" className="font-semibold">
                    Fleet send capacity today
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {metrics.dailySendsUsed.toLocaleString()} of{' '}
                    {metrics.dailySendCapacity.toLocaleString()} sends used across all
                    mailboxes
                  </Typography>
                </Stack>
              </Stack>
              <Box className="w-full sm:w-64">
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                  className="mb-1"
                >
                  <Typography variant="caption" color="text.secondary">
                    Utilization
                  </Typography>
                  <Typography variant="caption" className="font-bold">
                    {utilization}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(utilization, 100)}
                  color={utilizationColor}
                  className="h-2 rounded-full"
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>
      ) : null}
    </Stack>
  );
}
