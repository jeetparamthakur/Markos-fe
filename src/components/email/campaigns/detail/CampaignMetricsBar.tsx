'use client';

import AdsClickOutlinedIcon from '@mui/icons-material/AdsClickOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import ReplyOutlinedIcon from '@mui/icons-material/ReplyOutlined';
import UnsubscribeOutlinedIcon from '@mui/icons-material/UnsubscribeOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { SvgIconComponent } from '@mui/icons-material';
import type {
  EmailCampaignProgressEngagement,
  EmailCampaignProgressTimeline,
} from '@/lib/email/campaigns/progress-types';

interface MetricContext {
  engagement: EmailCampaignProgressEngagement;
  timeline: EmailCampaignProgressTimeline | null;
}

interface MetricConfig {
  key: string;
  label: string;
  trend?: string;
  icon: SvgIconComponent;
  iconClassName: string;
  getValue: (engagement: EmailCampaignProgressEngagement) => string;
  getTrend?: (ctx: MetricContext) => string;
}

function computeSentPercent(sent: number, totalContacts: number): number {
  if (totalContacts <= 0) {
    return 0;
  }

  return Math.round((sent / totalContacts) * 100);
}

const METRICS: MetricConfig[] = [
  {
    key: 'sent',
    label: 'Total sent',
    icon: EmailOutlinedIcon,
    iconClassName: 'bg-primary-soft text-primary',
    getValue: (engagement) => engagement.sent.toLocaleString(),
    getTrend: ({ engagement, timeline }) => {
      const total = timeline?.totalContacts ?? 0;
      const percent = computeSentPercent(engagement.sent, total);
      return `${percent}% of ${total.toLocaleString()} contacts`;
    },
  },
  {
    key: 'openRate',
    label: 'Open rate',
    trend: 'Opened vs sent',
    icon: VisibilityOutlinedIcon,
    iconClassName: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    getValue: (engagement) =>
      `${engagement.opened.toLocaleString()} opens (${engagement.openRate}%)`,
  },
  {
    key: 'ctr',
    label: 'CTR',
    trend: 'Clicked vs sent',
    icon: AdsClickOutlinedIcon,
    iconClassName: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    getValue: (engagement) => `${engagement.ctr}%`,
  },
  {
    key: 'replyRate',
    label: 'Reply rate',
    trend: 'Replied vs sent',
    icon: ReplyOutlinedIcon,
    iconClassName: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    getValue: (engagement) =>
      `${engagement.replied.toLocaleString()} replies (${engagement.replyRate}%)`,
  },
  {
    key: 'bounceRate',
    label: 'Bounce rate',
    trend: 'Bounced vs sent',
    icon: UnsubscribeOutlinedIcon,
    iconClassName: 'bg-red-500/10 text-red-600 dark:text-red-400',
    getValue: (engagement) => `${engagement.bounceRate}%`,
  },
];

const EMPTY_ENGAGEMENT: EmailCampaignProgressEngagement = {
  sent: 0,
  opened: 0,
  openRate: 0,
  clicked: 0,
  ctr: 0,
  replied: 0,
  replyRate: 0,
  bounced: 0,
  bounceRate: 0,
  spamReports: 0,
};

interface CampaignMetricsBarProps {
  engagement?: EmailCampaignProgressEngagement | null;
  timeline?: EmailCampaignProgressTimeline | null;
  isLoading: boolean;
}

function MetricCardSkeleton() {
  return (
    <Card className="dashboard-stat-card h-full rounded-[24px] shadow-none">
      <CardContent className="p-5">
        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Skeleton variant="rounded" width={48} height={48} className="rounded-2xl" />
          <Box className="min-w-0 flex-1">
            <Skeleton width="55%" height={20} />
            <Skeleton width="40%" height={36} className="mt-1" />
            <Skeleton width="70%" height={16} className="mt-1.5" />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function MetricCard({
  metric,
  context,
}: {
  metric: MetricConfig;
  context: MetricContext;
}) {
  const Icon = metric.icon;
  const trend = metric.getTrend?.(context) ?? metric.trend ?? '';

  return (
    <Card className="dashboard-stat-card h-full rounded-[24px] shadow-none">
      <CardContent className="p-5">
        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Box className={`rounded-2xl p-3 ${metric.iconClassName}`}>
            <Icon fontSize="small" />
          </Box>
          <Box className="min-w-0 flex-1">
            <Typography variant="body2" color="text.secondary">
              {metric.label}
            </Typography>
            <Typography
              variant="h4"
              className="mt-0.5 font-bold tracking-tight"
              sx={{ letterSpacing: '-0.02em' }}
            >
              {metric.getValue(context.engagement)}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              className="mt-1 block leading-snug"
            >
              {trend}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function CampaignMetricsBar({
  engagement,
  timeline = null,
  isLoading,
}: CampaignMetricsBarProps) {
  const metrics = engagement ?? EMPTY_ENGAGEMENT;
  const context: MetricContext = { engagement: metrics, timeline };

  return (
    <Grid container spacing={2.5}>
      {METRICS.map((metric) => (
        <Grid key={metric.key} size={{ xs: 6, sm: 6, lg: 4, xl: 2.4 }}>
          {isLoading ? (
            <MetricCardSkeleton />
          ) : (
            <MetricCard metric={metric} context={context} />
          )}
        </Grid>
      ))}
    </Grid>
  );
}
