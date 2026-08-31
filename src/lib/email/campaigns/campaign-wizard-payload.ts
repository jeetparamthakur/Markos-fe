import type { CreateEmailCampaignInput } from '@/lib/email/campaigns/types';
import { DEFAULT_FOLLOW_UP_DELAY_DAYS } from '@/lib/email/campaigns/sequence-defaults';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

function normalizeCustomFieldValues(
  values: Record<string, string> | undefined,
): Record<string, string> | undefined {
  if (!values) {
    return undefined;
  }

  const normalized = Object.fromEntries(
    Object.entries(values).filter(([, value]) => value.trim().length > 0),
  );

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

export function mapWizardFormToCampaignPayload(
  values: CampaignWizardFormValues,
): CreateEmailCampaignInput {
  return {
    name: values.name,
    goal: values.goal || undefined,
    campaignTypeId: values.type || undefined,
    brandId: values.brand || undefined,
    regionId: values.region || undefined,
    customFieldValues: normalizeCustomFieldValues(values.customFieldValues),
    ...(values.mailboxSenders.length > 0
      ? { mailboxSenders: values.mailboxSenders }
      : {}),
    steps: [
      {
        stepOrder: 1,
        subject: values.initialOutreach.subject,
        body: values.initialOutreach.body,
        delayDays: 0,
        delayMode: 'relative',
      },
      ...values.followUps.map((followUp, index) => ({
        stepOrder: index + 2,
        subject: followUp.subject,
        body: followUp.body,
        delayMode: followUp.delayMode ?? 'relative',
        delayDays:
          followUp.delayMode === 'absolute'
            ? 0
            : (followUp.delayDays ?? DEFAULT_FOLLOW_UP_DELAY_DAYS),
        scheduledDate:
          followUp.delayMode === 'absolute'
            ? followUp.scheduledDate
            : undefined,
      })),
    ],
  };
}
