import { MAILBOX_PROVIDER_OPTIONS } from '@/lib/email/mailbox-providers';
import type { MailboxProvider, SenderMailbox } from '@/lib/email/mailbox-types';

export interface MailboxDashboardMetrics {
  total: number;
  active: number;
  connected: number;
  dailySendsUsed: number;
  dailySendCapacity: number;
  needsAttention: number;
  warmupEnabled: number;
  deliverabilityEnabled: number;
}

export interface MailboxChartPoint {
  label: string;
  value: number;
  color: string;
  used?: number;
  limit?: number;
  percent?: number;
}

export interface MailboxDashboardStat {
  key: string;
  label: string;
  value: string;
  detail: string;
  tone: 'default' | 'primary' | 'success' | 'warning';
}

export function computeMailboxDashboardMetrics(
  mailboxes: SenderMailbox[],
): MailboxDashboardMetrics {
  return mailboxes.reduce(
    (metrics, mailbox) => ({
      total: metrics.total + 1,
      active: metrics.active + (mailbox.status === 'active' ? 1 : 0),
      connected:
        metrics.connected + (mailbox.config.syncStatus === 'connected' ? 1 : 0),
      dailySendsUsed: metrics.dailySendsUsed + mailbox.dailySendsUsed,
      dailySendCapacity: metrics.dailySendCapacity + mailbox.dailySendLimit,
      needsAttention:
        metrics.needsAttention +
        (mailbox.config.syncStatus === 'error' ||
        (mailbox.status === 'active' &&
          mailbox.dailySendLimit > 0 &&
          mailbox.dailySendsUsed >= mailbox.dailySendLimit)
          ? 1
          : 0),
      warmupEnabled: metrics.warmupEnabled + (mailbox.warmupEnabled ? 1 : 0),
      deliverabilityEnabled:
        metrics.deliverabilityEnabled + (mailbox.deliverabilityEnabled ? 1 : 0),
    }),
    {
      total: 0,
      active: 0,
      connected: 0,
      dailySendsUsed: 0,
      dailySendCapacity: 0,
      needsAttention: 0,
      warmupEnabled: 0,
      deliverabilityEnabled: 0,
    },
  );
}

export function getCapacityUtilization(metrics: MailboxDashboardMetrics): number {
  if (metrics.dailySendCapacity <= 0) {
    return 0;
  }

  return Math.round((metrics.dailySendsUsed / metrics.dailySendCapacity) * 100);
}

export function buildMailboxDashboardStats(
  metrics: MailboxDashboardMetrics,
): MailboxDashboardStat[] {
  const utilization = getCapacityUtilization(metrics);
  const remaining = Math.max(metrics.dailySendCapacity - metrics.dailySendsUsed, 0);

  return [
    {
      key: 'total',
      label: 'Total mailboxes',
      value: metrics.total.toLocaleString(),
      detail: `${metrics.active} active · ${metrics.total - metrics.active} inactive`,
      tone: 'primary',
    },
    {
      key: 'connected',
      label: 'Connected',
      value: metrics.connected.toLocaleString(),
      detail: `${metrics.total > 0 ? Math.round((metrics.connected / metrics.total) * 100) : 0}% of fleet synced`,
      tone: 'success',
    },
    {
      key: 'capacity',
      label: 'Sends used today',
      value: metrics.dailySendsUsed.toLocaleString(),
      detail: `${remaining.toLocaleString()} remaining · ${utilization}% utilized`,
      tone: 'default',
    },
    {
      key: 'attention',
      label: 'Need attention',
      value: metrics.needsAttention.toLocaleString(),
      detail:
        metrics.needsAttention > 0
          ? 'Connection errors or limits reached'
          : 'All mailboxes healthy',
      tone: metrics.needsAttention > 0 ? 'warning' : 'success',
    },
  ];
}

export function buildProviderDistributionPoints(
  mailboxes: SenderMailbox[],
): MailboxChartPoint[] {
  const counts = new Map<MailboxProvider, number>();

  for (const mailbox of mailboxes) {
    counts.set(mailbox.provider, (counts.get(mailbox.provider) ?? 0) + 1);
  }

  return MAILBOX_PROVIDER_OPTIONS.map((option) => ({
    label: option.label,
    value: counts.get(option.id) ?? 0,
    color: option.accent,
  })).filter((point) => point.value > 0);
}

export function buildConnectionHealthPoints(
  mailboxes: SenderMailbox[],
): MailboxChartPoint[] {
  const connected = mailboxes.filter(
    (mailbox) => mailbox.config.syncStatus === 'connected',
  ).length;
  const pending = mailboxes.filter(
    (mailbox) => mailbox.config.syncStatus === 'pending',
  ).length;
  const error = mailboxes.filter(
    (mailbox) => mailbox.config.syncStatus === 'error',
  ).length;

  return [
    { label: 'Connected', value: connected, color: '#059669' },
    { label: 'Pending', value: pending, color: '#D97706' },
    { label: 'Error', value: error, color: '#DC2626' },
  ].filter((point) => point.value > 0);
}

export function buildFleetCapacityPoints(
  metrics: MailboxDashboardMetrics,
): MailboxChartPoint[] {
  const remaining = Math.max(metrics.dailySendCapacity - metrics.dailySendsUsed, 0);

  return [
    {
      label: 'Used today',
      value: metrics.dailySendsUsed,
      color: '#4338CA',
    },
    {
      label: 'Remaining',
      value: remaining,
      color: '#94A3B8',
    },
  ];
}

export function buildSendUsageByMailboxPoints(
  mailboxes: SenderMailbox[],
  limit = 8,
): MailboxChartPoint[] {
  return [...mailboxes]
    .map((mailbox) => {
      const percent =
        mailbox.dailySendLimit > 0
          ? Math.round((mailbox.dailySendsUsed / mailbox.dailySendLimit) * 100)
          : 0;

      return {
        label: mailbox.displayName,
        value: percent,
        percent,
        used: mailbox.dailySendsUsed,
        limit: mailbox.dailySendLimit,
        color:
          percent >= 100 ? '#DC2626' : percent >= 80 ? '#D97706' : '#4338CA',
      };
    })
    .sort((left, right) => right.percent! - left.percent!)
    .slice(0, limit);
}

export function buildFeatureAdoptionPoints(
  metrics: MailboxDashboardMetrics,
  deliverabilityFeatureEnabled: boolean,
): MailboxChartPoint[] {
  const points: MailboxChartPoint[] = [
    {
      label: 'Warmup enabled',
      value: metrics.warmupEnabled,
      color: '#EA580C',
    },
    {
      label: 'Active senders',
      value: metrics.active,
      color: '#059669',
    },
  ];

  if (deliverabilityFeatureEnabled) {
    points.push({
      label: 'Deliverability on',
      value: metrics.deliverabilityEnabled,
      color: '#4338CA',
    });
  }

  return points;
}
