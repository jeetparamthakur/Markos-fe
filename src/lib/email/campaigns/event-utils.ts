import type { EmailCampaignEventType } from '@/lib/email/campaigns/event-types';
import { CAMPAIGN_EVENT_TYPE_LABELS } from '@/lib/email/campaigns/event-types';
import { formatTrackingTimestamp } from '@/lib/email/campaigns/recipient-status-utils';

export function formatCampaignEventDescription(event: {
  eventType: EmailCampaignEventType;
  recipientEmail: string;
  stepOrder: number | null;
  metadata: {
    url?: string;
    reason?: string;
  };
}): string {
  const label = CAMPAIGN_EVENT_TYPE_LABELS[event.eventType];
  const step =
    event.stepOrder !== null ? ` (Step ${event.stepOrder})` : '';

  switch (event.eventType) {
    case 'click':
      return `${event.recipientEmail} clicked${step}${
        event.metadata.url ? `: ${event.metadata.url}` : ''
      }`;
    case 'bounce':
    case 'send_failed':
      return `${event.recipientEmail} ${label.toLowerCase()}${step}${
        event.metadata.reason ? `: ${event.metadata.reason}` : ''
      }`;
    default:
      return `${event.recipientEmail} ${label.toLowerCase()}${step}`;
  }
}

export function formatCampaignEventTimestamp(occurredAt: string): string {
  return formatTrackingTimestamp(occurredAt);
}
