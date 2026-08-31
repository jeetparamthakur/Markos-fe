import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';
import { DEFAULT_INITIAL_OUTREACH_BODY } from '@/lib/email/campaigns/sequence-defaults';
import {
  DEFAULT_ACTIVE_WEEKDAYS,
  DEFAULT_DAILY_BATCH_SIZE,
  DEFAULT_SENDING_WINDOW_END_MINUTES,
  DEFAULT_SENDING_WINDOW_START_MINUTES,
  getDefaultTimezone,
} from '@/lib/email/campaigns/schedule-utils';

export type CampaignWizardStepId =
  | 'basic-info'
  | 'sequence'
  | 'audience'
  | 'schedule'
  | 'mailboxes';

export interface CampaignWizardStep {
  id: CampaignWizardStepId;
  label: string;
  subtitle: string;
}

export const CAMPAIGN_WIZARD_STEPS: CampaignWizardStep[] = [
  {
    id: 'basic-info',
    label: 'Basic Info',
    subtitle: 'Name your campaign and set optional metadata.',
  },
  {
    id: 'sequence',
    label: 'Sequence',
    subtitle: 'Write your first email and add follow-ups for non-replies.',
  },
  {
    id: 'audience',
    label: 'Audience',
    subtitle: 'Pick who receives this campaign.',
  },
  {
    id: 'schedule',
    label: 'Schedule',
    subtitle: 'Set your launch date, batch size, and sending window.',
  },
  {
    id: 'mailboxes',
    label: 'Mailboxes',
    subtitle: 'Choose sending mailboxes and confirm everything before launch.',
  },
];

export type { CampaignWizardFormValues };

export const CAMPAIGN_WIZARD_DEFAULT_VALUES: CampaignWizardFormValues = {
  name: '',
  type: '',
  brand: '',
  region: '',
  customFieldValues: {},
  goal: '',
  mailboxSenders: [],
  initialOutreach: {
    subject: '',
    body: DEFAULT_INITIAL_OUTREACH_BODY,
  },
  followUps: [],
  campaignId: undefined,
  selectedSequenceTemplateId: '',
  audienceListType: 'contact',
  audienceListId: '',
  launchDate: '',
  dailyBatchSize: DEFAULT_DAILY_BATCH_SIZE,
  sendingWindowStartMinutes: DEFAULT_SENDING_WINDOW_START_MINUTES,
  sendingWindowEndMinutes: DEFAULT_SENDING_WINDOW_END_MINUTES,
  timezone: getDefaultTimezone(),
  activeWeekdays: [...DEFAULT_ACTIVE_WEEKDAYS],
};

export const STEP1_FIELD_NAMES = ['name'] as const;

export const STEP2_FIELD_NAMES = [
  'initialOutreach',
  'followUps',
] as const;

export const STEP3_FIELD_NAMES = [
  'audienceListType',
  'audienceListId',
] as const;

export const STEP4_FIELD_NAMES = [
  'launchDate',
  'dailyBatchSize',
  'sendingWindowStartMinutes',
  'sendingWindowEndMinutes',
  'timezone',
  'activeWeekdays',
] as const;

export const STEP5_FIELD_NAMES = ['mailboxSenders'] as const;
