import type { EmailCampaign, EmailCampaignStatus } from '@/lib/email/campaigns/types';

export interface MailboxCampaignGroup {
  id: string;
  label: string;
  statuses: EmailCampaignStatus[];
}

export const MAILBOX_CAMPAIGN_GROUPS: MailboxCampaignGroup[] = [
  { id: 'running', label: 'Running', statuses: ['scheduled', 'sending'] },
  { id: 'paused', label: 'Paused', statuses: ['paused'] },
  { id: 'completed', label: 'Completed', statuses: ['sent'] },
  { id: 'draft', label: 'Draft', statuses: ['draft'] },
  { id: 'stopped', label: 'Stopped & failed', statuses: ['stopped', 'failed'] },
];

export function getMailboxLinkedCampaigns(
  campaigns: EmailCampaign[],
  mailboxId: string,
): EmailCampaign[] {
  return campaigns.filter((campaign) =>
    campaign.mailboxSenders.some((sender) => sender.mailboxId === mailboxId),
  );
}

export function getMailboxCampaignSender(
  campaign: EmailCampaign,
  mailboxId: string,
) {
  return campaign.mailboxSenders.find((sender) => sender.mailboxId === mailboxId);
}

export function groupMailboxCampaignsBySection(
  campaigns: EmailCampaign[],
): Array<MailboxCampaignGroup & { campaigns: EmailCampaign[] }> {
  return MAILBOX_CAMPAIGN_GROUPS.map((group) => ({
    ...group,
    campaigns: campaigns.filter((campaign) => group.statuses.includes(campaign.status)),
  })).filter((group) => group.campaigns.length > 0);
}

export function countMailboxCampaignsByStatus(
  campaigns: EmailCampaign[],
  statuses: EmailCampaignStatus[],
): number {
  return campaigns.filter((campaign) => statuses.includes(campaign.status)).length;
}
