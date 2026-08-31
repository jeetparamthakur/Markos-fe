'use client';

import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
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
  formatSyncStatusLabel,
  getSendProgressColor,
  getSendProgressValue,
  getSyncStatusDotClass,
} from '@/lib/email/mailbox-display';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxDetailMetricsProps {
  mailbox: SenderMailbox | null;
  isLoading: boolean;
}

interface MetricTileProps {
  icon: ReactNode;
  iconClassName: string;
  label: string;
  value: ReactNode;
  footer?: ReactNode;
}

function MetricTile({ icon, iconClassName, label, value, footer }: MetricTileProps) {
  return (
    <Card className="dashboard-stat-card h-full rounded-2xl shadow-none">
      <CardContent className="p-4">
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
          <Box
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
            aria-hidden
          >
            {icon}
          </Box>
          <Stack spacing={0.5} className="min-w-0 flex-1">
            <Typography variant="caption" color="text.secondary">
              {label}
            </Typography>
            <Typography
              variant="body1"
              className="font-bold tracking-tight"
              sx={{ letterSpacing: '-0.01em' }}
            >
              {value}
            </Typography>
            {footer}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function MailboxDetailMetrics({
  mailbox,
  isLoading,
}: MailboxDetailMetricsProps) {
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');

  if (isLoading || !mailbox) {
    return (
      <Grid container spacing={2}>
        {Array.from({ length: deliverabilityFeatureEnabled ? 4 : 3 }).map((_, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
            <Skeleton variant="rounded" height={88} className="rounded-2xl" />
          </Grid>
        ))}
      </Grid>
    );
  }

  const progressColor = getSendProgressColor(
    mailbox.dailySendsUsed,
    mailbox.dailySendLimit,
  );
  const progressValue = getSendProgressValue(
    mailbox.dailySendsUsed,
    mailbox.dailySendLimit,
  );

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <MetricTile
          icon={<SendOutlinedIcon fontSize="small" />}
          iconClassName="bg-primary-soft text-primary"
          label="Daily sends"
          value={
            <span className="tabular-nums">
              {mailbox.dailySendsUsed} / {mailbox.dailySendLimit}
            </span>
          }
          footer={
            <LinearProgress
              variant="determinate"
              value={progressValue}
              color={progressColor}
              className="mt-1 h-2 rounded-full"
            />
          }
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <MetricTile
          icon={<SyncOutlinedIcon fontSize="small" />}
          iconClassName="bg-sky-500/10 text-sky-600 dark:text-sky-400"
          label="Sync status"
          value={
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
              <span
                className={getSyncStatusDotClass(mailbox.config.syncStatus)}
                aria-hidden
              />
              <span className="capitalize">
                {formatSyncStatusLabel(mailbox.config.syncStatus)}
              </span>
            </Stack>
          }
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <MetricTile
          icon={<LocalFireDepartmentOutlinedIcon fontSize="small" />}
          iconClassName="bg-orange-500/10 text-orange-600 dark:text-orange-400"
          label="Warmup"
          value={mailbox.warmupEnabled ? 'Enabled' : 'Disabled'}
        />
      </Grid>

      {deliverabilityFeatureEnabled ? (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <MetricTile
            icon={<MarkEmailReadOutlinedIcon fontSize="small" />}
            iconClassName="bg-primary-soft text-primary"
            label="Deliverability"
            value={mailbox.deliverabilityEnabled ? 'Enabled' : 'Disabled'}
          />
        </Grid>
      ) : null}
    </Grid>
  );
}
