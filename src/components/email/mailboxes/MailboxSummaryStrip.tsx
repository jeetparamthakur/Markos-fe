'use client';

import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  getCapacityUtilization,
  type MailboxDashboardMetrics,
} from '@/lib/email/mailbox-dashboard-metrics';

interface MailboxSummaryStripProps {
  metrics: MailboxDashboardMetrics;
  isLoading: boolean;
  onShowAttention?: () => void;
}

export default function MailboxSummaryStrip({
  metrics,
  isLoading,
  onShowAttention,
}: MailboxSummaryStripProps) {
  if (isLoading) {
    return <Skeleton variant="rounded" height={56} className="rounded-2xl" />;
  }

  if (metrics.total === 0) {
    return null;
  }

  const utilization = getCapacityUtilization(metrics);
  const utilizationColor =
    utilization >= 100 ? 'error' : utilization >= 80 ? 'warning' : 'success';

  return (
    <Box className="mailboxes-summary-strip">
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}
      >
        <Stack direction="row" spacing={2} className="flex-wrap gap-y-2">
          <Typography variant="body2" color="text.secondary">
            <strong className="text-foreground">{metrics.total}</strong>{' '}
            mailbox{metrics.total === 1 ? '' : 'es'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong className="text-emerald-600 dark:text-emerald-400">{metrics.active}</strong>{' '}
            active
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <strong className="text-sky-600 dark:text-sky-400">{metrics.connected}</strong>{' '}
            connected
          </Typography>
          {metrics.needsAttention > 0 ? (
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
              <WarningAmberOutlinedIcon fontSize="small" className="text-amber-600" />
              {onShowAttention ? (
                <Button
                  size="small"
                  onClick={onShowAttention}
                  className="h-auto min-w-0 p-0 font-semibold normal-case text-amber-700 underline-offset-2 hover:underline dark:text-amber-400"
                >
                  {metrics.needsAttention} need attention
                </Button>
              ) : (
                <Typography variant="body2" className="font-semibold text-amber-700 dark:text-amber-400">
                  {metrics.needsAttention} need attention
                </Typography>
              )}
            </Stack>
          ) : null}
        </Stack>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }} className="w-full md:w-auto md:min-w-[240px]">
          <SendOutlinedIcon fontSize="small" className="shrink-0 text-muted-foreground" />
          <Box className="min-w-0 flex-1">
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', justifyContent: 'space-between' }}
              className="mb-0.5"
            >
              <Typography variant="caption" color="text.secondary">
                Fleet capacity today
              </Typography>
              <Typography variant="caption" className="font-semibold tabular-nums">
                {utilization}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={Math.min(utilization, 100)}
              color={utilizationColor}
              className="h-1.5 rounded-full"
            />
          </Box>
        </Stack>
      </Stack>
    </Box>
  );
}
