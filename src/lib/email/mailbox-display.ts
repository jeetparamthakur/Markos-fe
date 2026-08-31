import { MAILBOX_PROVIDER_OPTIONS } from '@/lib/email/mailbox-providers';
import type {
  MailboxProvider,
  MailboxSyncStatus,
  SenderMailbox,
} from '@/lib/email/mailbox-types';

export function getMailboxProviderOption(provider: MailboxProvider) {
  return (
    MAILBOX_PROVIDER_OPTIONS.find((option) => option.id === provider) ??
    MAILBOX_PROVIDER_OPTIONS[0]
  );
}

export function getSendProgressColor(
  used: number,
  limit: number,
): 'success' | 'warning' | 'error' {
  const percentage = limit > 0 ? (used / limit) * 100 : 0;

  if (percentage >= 100) {
    return 'error';
  }

  if (percentage >= 80) {
    return 'warning';
  }

  return 'success';
}

export function getSendProgressValue(used: number, limit: number): number {
  if (limit <= 0) {
    return 0;
  }

  return Math.min((used / limit) * 100, 100);
}

export function formatSyncStatusLabel(status: MailboxSyncStatus): string {
  switch (status) {
    case 'connected':
      return 'Connected';
    case 'pending':
      return 'Pending';
    case 'error':
      return 'Connection error';
    default:
      return status;
  }
}

export function getSyncStatusDotClass(status: MailboxSyncStatus): string {
  switch (status) {
    case 'connected':
      return 'mailbox-status-dot mailbox-status-dot-connected';
    case 'error':
      return 'mailbox-status-dot mailbox-status-dot-error';
    case 'pending':
    default:
      return 'mailbox-status-dot mailbox-status-dot-pending';
  }
}

export function formatRelativeTimestamp(value: string | null): string {
  if (!value) {
    return 'Never synced';
  }

  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) {
    return 'Just now';
  }

  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function mailboxNeedsAttention(mailbox: SenderMailbox): boolean {
  return (
    mailbox.config.syncStatus === 'error' ||
    (mailbox.status === 'active' &&
      mailbox.dailySendLimit > 0 &&
      mailbox.dailySendsUsed >= mailbox.dailySendLimit)
  );
}

export function getMailboxAttentionReason(mailbox: SenderMailbox): string | null {
  if (mailbox.config.syncStatus === 'error') {
    return 'Connection failed — reconnect to resume sending';
  }

  if (
    mailbox.status === 'active' &&
    mailbox.dailySendLimit > 0 &&
    mailbox.dailySendsUsed >= mailbox.dailySendLimit
  ) {
    return 'Daily send limit reached for today';
  }

  return null;
}

export function getMailboxStatusLine(mailbox: SenderMailbox): string {
  const activity = mailbox.status === 'active' ? 'Active' : 'Inactive';
  const sync = formatSyncStatusLabel(mailbox.config.syncStatus);
  return `${activity} · ${sync}`;
}

export type MailboxSortKey = 'name' | 'sends' | 'status';

export function sortMailboxes<T extends SenderMailbox>(
  mailboxes: T[],
  sortKey: MailboxSortKey,
): T[] {
  const sorted = [...mailboxes];

  sorted.sort((left, right) => {
    switch (sortKey) {
      case 'sends': {
        const leftRatio =
          left.dailySendLimit > 0 ? left.dailySendsUsed / left.dailySendLimit : 0;
        const rightRatio =
          right.dailySendLimit > 0 ? right.dailySendsUsed / right.dailySendLimit : 0;
        return rightRatio - leftRatio;
      }
      case 'status': {
        const leftScore = mailboxNeedsAttention(left) ? 0 : left.status === 'active' ? 1 : 2;
        const rightScore = mailboxNeedsAttention(right) ? 0 : right.status === 'active' ? 1 : 2;
        return leftScore - rightScore;
      }
      case 'name':
      default:
        return left.displayName.localeCompare(right.displayName, undefined, {
          sensitivity: 'base',
        });
    }
  });

  return sorted;
}
