export type EmailCampaignStatus =
  | 'draft'
  | 'scheduled'
  | 'sending'
  | 'sent'
  | 'failed'
  | 'paused'
  | 'stopped';

export type EmailCampaignStatusBeforePause = 'scheduled' | 'sending';

export type AudienceListType = 'contact' | 'manual';

export interface EmailCampaignSequenceStep {
  id: string;
  stepOrder: number;
  subject: string;
  body: string;
  delayMode: 'relative' | 'absolute';
  delayDays: number;
  scheduledDate: string | null;
}

export interface EmailCampaignMailboxSender {
  id: string;
  mailboxId: string;
  senderName: string;
  senderEmail: string;
  signature: string | null;
  dailySendQuota: number | null;
}

export interface EmailCampaign {
  id: string;
  name: string;
  goal: string | null;
  status: EmailCampaignStatus;
  campaignTypeId: string | null;
  brandId: string | null;
  regionId: string | null;
  customFieldValues: Record<string, string>;
  audienceListType: AudienceListType | null;
  audienceListId: string | null;
  audienceCount: number;
  launchAt: string | null;
  dailyBatchSize: number;
  sendingWindowStartMinutes: number | null;
  sendingWindowEndMinutes: number | null;
  timezone: string | null;
  activeWeekdays: number[];
  estimatedEndAt: string | null;
  scheduledAt: string | null;
  pausedUntil: string | null;
  statusBeforePause: EmailCampaignStatusBeforePause | null;
  wizardStepIndex: number | null;
  steps: EmailCampaignSequenceStep[];
  mailboxSenders: EmailCampaignMailboxSender[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmailCampaignStepInput {
  stepOrder: number;
  subject: string;
  body: string;
  delayDays: number;
  delayMode?: 'relative' | 'absolute';
  scheduledDate?: string;
}

export interface CreateEmailCampaignMailboxSenderInput {
  mailboxId: string;
  senderName: string;
  senderEmail: string;
  signature?: string;
  dailySendQuota: number;
}

export interface CreateEmailCampaignInput {
  name: string;
  goal?: string;
  campaignTypeId?: string;
  brandId?: string;
  regionId?: string;
  customFieldValues?: Record<string, string>;
  steps: CreateEmailCampaignStepInput[];
  mailboxSenders?: CreateEmailCampaignMailboxSenderInput[];
}

export interface UpdateEmailCampaignInput {
  name?: string;
  goal?: string;
  campaignTypeId?: string | null;
  brandId?: string | null;
  regionId?: string | null;
  customFieldValues?: Record<string, string>;
  steps?: CreateEmailCampaignStepInput[];
  mailboxSenders?: CreateEmailCampaignMailboxSenderInput[];
  audienceListType?: AudienceListType;
  audienceListId?: string;
  wizardStepIndex?: number;
  launchAt?: string;
  dailyBatchSize?: number;
  sendingWindowStartMinutes?: number;
  sendingWindowEndMinutes?: number;
  timezone?: string;
  activeWeekdays?: number[];
}

export interface ScheduleEmailCampaignInput {
  launchAt: string;
  dailyBatchSize: number;
  sendingWindowStartMinutes: number;
  sendingWindowEndMinutes: number;
  timezone: string;
  activeWeekdays: number[];
}

export interface UpdateEmailCampaignAudienceInput {
  audienceListType: AudienceListType;
  audienceListId: string;
}

export interface UpdateEmailCampaignStatusInput {
  status: EmailCampaignStatus;
}

export interface PauseEmailCampaignInput {
  pausedUntil: string;
}

export type CampaignViewMode = 'table' | 'pipeline';
