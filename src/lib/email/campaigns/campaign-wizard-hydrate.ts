import {
  CAMPAIGN_WIZARD_DEFAULT_VALUES,
  CAMPAIGN_WIZARD_STEPS,
} from '@/lib/email/campaigns/wizard-types';
import {
  DEFAULT_ACTIVE_WEEKDAYS,
  DEFAULT_DAILY_BATCH_SIZE,
  DEFAULT_SENDING_WINDOW_END_MINUTES,
  DEFAULT_SENDING_WINDOW_START_MINUTES,
  getDefaultTimezone,
  resolveActiveWeekdays,
} from '@/lib/email/campaigns/schedule-utils';
import type { EmailCampaign } from '@/lib/email/campaigns/types';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

function formatLaunchAtToDateInput(
  launchAt: string | null,
  timezone: string | null,
): string {
  if (!launchAt || !timezone) {
    return '';
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return formatter.format(new Date(launchAt));
}

export function mapCampaignToWizardForm(
  campaign: EmailCampaign,
): CampaignWizardFormValues {
  const sortedSteps = [...campaign.steps].sort(
    (left, right) => left.stepOrder - right.stepOrder,
  );
  const initialStep = sortedSteps[0];
  const followUpSteps = sortedSteps.slice(1);
  const timezone = campaign.timezone ?? getDefaultTimezone();

  return {
    name: campaign.name,
    type: campaign.campaignTypeId ?? '',
    brand: campaign.brandId ?? '',
    region: campaign.regionId ?? '',
    customFieldValues: campaign.customFieldValues ?? {},
    goal: campaign.goal ?? '',
    initialOutreach: {
      subject: initialStep?.subject ?? '',
      body: initialStep?.body ?? CAMPAIGN_WIZARD_DEFAULT_VALUES.initialOutreach.body,
    },
    followUps: followUpSteps.map((step) => ({
      subject: step.subject,
      body: step.body,
      delayMode: step.delayMode,
      delayDays: step.delayMode === 'relative' ? step.delayDays : undefined,
      scheduledDate: step.scheduledDate ?? undefined,
    })),
    campaignId: campaign.id,
    selectedSequenceTemplateId: '',
    audienceListType: campaign.audienceListType ?? 'contact',
    audienceListId: campaign.audienceListId ?? '',
    launchDate: formatLaunchAtToDateInput(campaign.launchAt, timezone),
    dailyBatchSize: campaign.dailyBatchSize || DEFAULT_DAILY_BATCH_SIZE,
    sendingWindowStartMinutes:
      campaign.sendingWindowStartMinutes ?? DEFAULT_SENDING_WINDOW_START_MINUTES,
    sendingWindowEndMinutes:
      campaign.sendingWindowEndMinutes ?? DEFAULT_SENDING_WINDOW_END_MINUTES,
    timezone,
    activeWeekdays: resolveActiveWeekdays(
      campaign.activeWeekdays.length > 0
        ? campaign.activeWeekdays
        : [...DEFAULT_ACTIVE_WEEKDAYS],
    ),
    mailboxSenders: campaign.mailboxSenders.map((sender) => ({
      mailboxId: sender.mailboxId,
      senderName: sender.senderName,
      senderEmail: sender.senderEmail,
      signature: sender.signature ?? undefined,
      dailySendQuota: sender.dailySendQuota ?? 1,
    })),
  };
}

export function resolveWizardStepIndex(campaign: EmailCampaign): number {
  if (
    campaign.wizardStepIndex != null &&
    campaign.wizardStepIndex >= 0 &&
    campaign.wizardStepIndex < CAMPAIGN_WIZARD_STEPS.length
  ) {
    return campaign.wizardStepIndex;
  }

  if (!campaign.audienceListId) {
    return 2;
  }

  if (campaign.mailboxSenders.length > 0) {
    return 4;
  }

  return 3;
}
