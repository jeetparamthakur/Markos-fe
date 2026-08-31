'use client';

import Stack from '@mui/material/Stack';
import { useFieldArray, useFormContext } from 'react-hook-form';
import AddFollowUpButton from '@/components/email/campaigns/create/sequence/AddFollowUpButton';
import FollowUpCard from '@/components/email/campaigns/create/sequence/FollowUpCard';
import InitialOutreachCard from '@/components/email/campaigns/create/sequence/InitialOutreachCard';
import SaveAsTemplateBar from '@/components/email/campaigns/create/sequence/SaveAsTemplateBar';
import WizardFormSection from '@/components/email/campaigns/create/WizardFormSection';
import WizardStepIntro from '@/components/email/campaigns/create/WizardStepIntro';
import TemplateSelectField, {
  START_FROM_SCRATCH_VALUE,
} from '@/components/email/campaigns/shared/TemplateSelectField';
import { useConfirm } from '@/hooks/useConfirm';
import { useEmailTemplates } from '@/hooks/useEmailTemplates';
import {
  DEFAULT_FOLLOW_UP_BODY,
  DEFAULT_FOLLOW_UP_DELAY_DAYS,
  DEFAULT_FOLLOW_UP_SUBJECT,
} from '@/lib/email/campaigns/sequence-defaults';
import {
  getScratchInitialOutreach,
  hasSequenceContent,
  mapSequenceTemplateToWizardSteps,
} from '@/lib/email/campaigns/template-mapping';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

export default function SequenceStep() {
  const confirm = useConfirm();
  const { control, getValues, setValue, watch } =
    useFormContext<CampaignWizardFormValues>();
  const { templates, isLoading, refetch } = useEmailTemplates({ type: 'sequence' });
  const selectedSequenceTemplateId = watch('selectedSequenceTemplateId') ?? '';
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'followUps',
  });

  async function handleRemove(index: number) {
    const followUp = getValues(`followUps.${index}`);
    const hasContent =
      Boolean(followUp?.subject?.trim()) || Boolean(followUp?.body?.trim());

    if (hasContent) {
      const shouldRemove = await confirm({
        title: 'Remove follow-up?',
        description:
          'This follow-up has content that will be lost if you remove it.',
        variant: 'warning',
        confirmLabel: 'Remove',
        cancelLabel: 'Keep follow-up',
      });

      if (!shouldRemove) {
        return;
      }
    }

    remove(index);
  }

  function handleAddFollowUp() {
    append({
      delayMode: 'relative',
      delayDays: DEFAULT_FOLLOW_UP_DELAY_DAYS,
      subject: DEFAULT_FOLLOW_UP_SUBJECT,
      body: DEFAULT_FOLLOW_UP_BODY,
    });
  }

  async function handleSequenceTemplateChange(templateId: string) {
    const currentValues = getValues();

    if (
      templateId &&
      hasSequenceContent({
        initialOutreach: currentValues.initialOutreach,
        followUps: currentValues.followUps,
      })
    ) {
      const shouldReplace = await confirm({
        title: 'Replace current sequence?',
        description:
          'Applying a sequence template will replace your current outreach and follow-up content.',
        variant: 'warning',
        confirmLabel: 'Replace',
        cancelLabel: 'Cancel',
      });

      if (!shouldReplace) {
        return;
      }
    }

    setValue('selectedSequenceTemplateId', templateId, { shouldDirty: true });

    if (!templateId) {
      setValue('initialOutreach', getScratchInitialOutreach());
      replace([]);
      return;
    }

    const template = templates.find((item) => item.id === templateId);
    if (!template) {
      return;
    }

    const mapped = mapSequenceTemplateToWizardSteps(template);
    setValue('initialOutreach', mapped.initialOutreach);
    replace(mapped.followUps);
  }

  return (
    <Stack spacing={4}>
      <WizardStepIntro
        title="Email sequence"
        description="Step 1 is the initial outreach. Add follow-ups below — each sends if the previous step gets no reply."
      />

      <WizardFormSection
        title="Start from a template"
        description="Apply a saved sequence to pre-fill your emails, or start from scratch."
      >
        <TemplateSelectField
          type="sequence"
          value={selectedSequenceTemplateId || START_FROM_SCRATCH_VALUE}
          onChange={(templateId) => void handleSequenceTemplateChange(templateId)}
          label="Apply sequence template"
          templates={templates}
          isLoading={isLoading}
        />

        <SaveAsTemplateBar onTemplateSaved={refetch} />
      </WizardFormSection>

      <InitialOutreachCard />

      {fields.map((field, index) => (
        <FollowUpCard
          key={field.id}
          index={index}
          stepNumber={index + 2}
          onRemove={() => void handleRemove(index)}
          divided
        />
      ))}

      <AddFollowUpButton onClick={handleAddFollowUp} />
    </Stack>
  );
}
