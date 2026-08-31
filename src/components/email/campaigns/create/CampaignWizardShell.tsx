'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import CampaignWizardStepper from '@/components/email/campaigns/create/CampaignWizardStepper';
import BasicInfoStep from '@/components/email/campaigns/create/steps/BasicInfoStep';
import AudienceStep from '@/components/email/campaigns/create/steps/AudienceStep';
import MailboxesStep from '@/components/email/campaigns/create/steps/MailboxesStep';
import ScheduleStep from '@/components/email/campaigns/create/steps/ScheduleStep';
import SequenceStep from '@/components/email/campaigns/create/steps/SequenceStep';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import SettingsNavButton from '@/components/settings/SettingsNavButton';
import { useConfirm } from '@/hooks/useConfirm';
import { useDeleteEmailCampaign } from '@/hooks/useEmailCampaigns';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useOrgPath } from '@/hooks/useOrgPath';
import { emailCampaignService } from '@/lib/api/services/email-campaign.service';
import { mapWizardFormToCampaignPayload } from '@/lib/email/campaigns/campaign-wizard-payload';
import type { UpdateEmailCampaignInput } from '@/lib/email/campaigns/types';
import {
  CAMPAIGN_WIZARD_DEFAULT_VALUES,
  CAMPAIGN_WIZARD_STEPS,
  STEP1_FIELD_NAMES,
  STEP2_FIELD_NAMES,
  STEP3_FIELD_NAMES,
  STEP4_FIELD_NAMES,
  STEP5_FIELD_NAMES,
} from '@/lib/email/campaigns/wizard-types';
import {
  campaignWizardSchema,
  type CampaignWizardFormValues,
} from '@/lib/schemas/campaign-wizard';

const STEP_COUNT = CAMPAIGN_WIZARD_STEPS.length;

interface CampaignWizardShellProps {
  mode?: 'create' | 'resume';
  initialValues?: CampaignWizardFormValues;
  initialStepIndex?: number;
}

function getContinueLabel(stepIndex: number, isSaving: boolean): string {
  if (isSaving) {
    return 'Saving…';
  }

  switch (stepIndex) {
    case 0:
      return 'Save & continue';
    case 1:
      return 'Save & continue';
    case 2:
      return 'Save audience & continue';
    default:
      return 'Continue';
  }
}

function buildWizardProgressPayload(
  stepIndex: number,
  values: CampaignWizardFormValues,
  includeSchedule: boolean,
): UpdateEmailCampaignInput {
  const payload: UpdateEmailCampaignInput = {
    wizardStepIndex: stepIndex,
  };

  if (includeSchedule) {
    payload.launchAt = values.launchDate;
    payload.dailyBatchSize = values.dailyBatchSize;
    payload.sendingWindowStartMinutes = values.sendingWindowStartMinutes;
    payload.sendingWindowEndMinutes = values.sendingWindowEndMinutes;
    payload.timezone = values.timezone;
    payload.activeWeekdays = values.activeWeekdays;
  }

  return payload;
}

export default function CampaignWizardShell({
  mode = 'create',
  initialValues,
  initialStepIndex = 0,
}: CampaignWizardShellProps) {
  const router = useRouter();
  const toOrgPath = useOrgPath();
  const confirm = useConfirm();
  const canDeleteDraft = useHasPermission('email-campaigns:delete');
  const { deleteCampaign, isDeleting } = useDeleteEmailCampaign();
  const [activeStepIndex, setActiveStepIndex] = useState(initialStepIndex);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isResumeMode = mode === 'resume';

  const form = useForm<CampaignWizardFormValues>({
    resolver: zodResolver(campaignWizardSchema),
    defaultValues: initialValues ?? CAMPAIGN_WIZARD_DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const activeStep = CAMPAIGN_WIZARD_STEPS[activeStepIndex];
  const isFirstStep = activeStepIndex === 0;
  const isLastStep = activeStepIndex === CAMPAIGN_WIZARD_STEPS.length - 1;
  const isSequenceStep = activeStep.id === 'sequence';
  const isAudienceStep = activeStep.id === 'audience';
  const isScheduleStep = activeStep.id === 'schedule';
  const campaignId = useWatch({ control: form.control, name: 'campaignId' });
  const showDeleteDraft = Boolean(campaignId) && canDeleteDraft;

  async function persistWizardProgress(
    stepIndex: number,
    values: CampaignWizardFormValues,
    includeSchedule = false,
  ) {
    if (!values.campaignId) {
      return;
    }

    await emailCampaignService.update(
      values.campaignId,
      buildWizardProgressPayload(stepIndex, values, includeSchedule),
    );
  }

  async function handleExit() {
    const hasSavedDraft = Boolean(form.getValues('campaignId'));

    if (form.formState.isDirty) {
      const shouldLeave = await confirm({
        title: hasSavedDraft ? 'Leave campaign editor?' : 'Discard campaign draft?',
        description: hasSavedDraft
          ? 'You have unsaved changes on this page. Your saved draft will stay in the campaigns list.'
          : 'You have unsaved changes. Leaving now will discard your progress on this campaign.',
        variant: 'warning',
        confirmLabel: hasSavedDraft ? 'Leave' : 'Discard',
        cancelLabel: 'Keep editing',
      });

      if (!shouldLeave) {
        return;
      }
    }

    router.push(toOrgPath('/email/campaigns'));
  }

  async function handleDeleteDraft() {
    const currentCampaignId = form.getValues('campaignId');

    if (!currentCampaignId) {
      return;
    }

    try {
      await deleteCampaign(currentCampaignId);
      router.push(toOrgPath('/email/campaigns'));
    } catch {
      // surfaced via mutation error if needed
    } finally {
      setDeleteOpen(false);
    }
  }

  async function handleBackToCampaigns(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    await handleExit();
  }

  async function saveDraft(values: CampaignWizardFormValues) {
    const payload = mapWizardFormToCampaignPayload(values);

    if (values.campaignId) {
      return emailCampaignService.update(values.campaignId, payload);
    }

    return emailCampaignService.create(payload);
  }

  async function handleNext() {
    setSaveError(null);

    if (isFirstStep) {
      const isValid = await form.trigger([...STEP1_FIELD_NAMES]);

      if (!isValid) {
        return;
      }
    }

    if (isSequenceStep) {
      const isValid = await form.trigger([...STEP2_FIELD_NAMES]);

      if (!isValid) {
        return;
      }

      setIsSaving(true);

      try {
        const values = form.getValues();
        const saved = await saveDraft(values);
        form.setValue('campaignId', saved.id, { shouldDirty: false });
      } catch (error) {
        setSaveError(
          error instanceof Error
            ? error.message
            : 'Unable to save campaign draft. Please try again.',
        );
        setIsSaving(false);
        return;
      }

      setIsSaving(false);
    }

    if (isAudienceStep) {
      const isValid = await form.trigger([...STEP3_FIELD_NAMES]);

      if (!isValid) {
        return;
      }

      const currentCampaignId = form.getValues('campaignId');
      if (!currentCampaignId) {
        setSaveError('Save the sequence step before selecting an audience.');
        return;
      }

      setIsSaving(true);

      try {
        const values = form.getValues();
        await emailCampaignService.updateAudience(currentCampaignId, {
          audienceListType: values.audienceListType,
          audienceListId: values.audienceListId,
        });
      } catch (error) {
        setSaveError(
          error instanceof Error
            ? error.message
            : 'Unable to save audience selection. Please try again.',
        );
        setIsSaving(false);
        return;
      }

      setIsSaving(false);
    }

    if (isScheduleStep) {
      const isValid = await form.trigger([...STEP4_FIELD_NAMES]);

      if (!isValid) {
        return;
      }
    }

    if (!isLastStep) {
      const nextStepIndex = activeStepIndex + 1;
      const values = form.getValues();

      if (values.campaignId) {
        setIsSaving(true);

        try {
          await persistWizardProgress(
            nextStepIndex,
            values,
            isScheduleStep,
          );
        } catch (error) {
          setSaveError(
            error instanceof Error
              ? error.message
              : 'Unable to save wizard progress. Please try again.',
          );
          setIsSaving(false);
          return;
        }

        setIsSaving(false);
      }

      setActiveStepIndex(nextStepIndex);
    }
  }

  async function handleFinish() {
    setSaveError(null);

    const values = form.getValues();
    const quotaFieldPaths = values.mailboxSenders.map(
      (_, index) => `mailboxSenders.${index}.dailySendQuota` as const,
    );

    const isScheduleValid = await form.trigger([...STEP4_FIELD_NAMES]);
    const isMailboxesValid = await form.trigger([
      ...STEP5_FIELD_NAMES,
      ...quotaFieldPaths,
    ]);

    if (!isScheduleValid || !isMailboxesValid) {
      return;
    }

    const currentCampaignId = values.campaignId;

    if (!currentCampaignId) {
      setSaveError('Complete the earlier wizard steps before scheduling.');
      return;
    }

    setIsSaving(true);

    try {
      await emailCampaignService.update(currentCampaignId, {
        mailboxSenders: values.mailboxSenders,
      });

      await emailCampaignService.schedule(currentCampaignId, {
        launchAt: values.launchDate,
        dailyBatchSize: values.dailyBatchSize,
        sendingWindowStartMinutes: values.sendingWindowStartMinutes,
        sendingWindowEndMinutes: values.sendingWindowEndMinutes,
        timezone: values.timezone,
        activeWeekdays: values.activeWeekdays,
      });

      router.push(toOrgPath('/email/campaigns'));
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : 'Unable to schedule this campaign. Please try again.',
      );
      setIsSaving(false);
    }
  }

  function handleBack() {
    setSaveError(null);

    if (!isFirstStep) {
      setActiveStepIndex((current) => current - 1);
    }
  }

  function renderStepContent() {
    switch (activeStep.id) {
      case 'basic-info':
        return <BasicInfoStep />;
      case 'sequence':
        return (
          <Stack spacing={2}>
            {saveError ? (
              <Alert severity="error" className="rounded-2xl">
                {saveError}
              </Alert>
            ) : null}
            <SequenceStep />
          </Stack>
        );
      case 'audience':
        return (
          <Stack spacing={2}>
            {saveError ? (
              <Alert severity="error" className="rounded-2xl">
                {saveError}
              </Alert>
            ) : null}
            <AudienceStep />
          </Stack>
        );
      case 'schedule':
        return (
          <Stack spacing={2}>
            {saveError ? (
              <Alert severity="error" className="rounded-2xl">
                {saveError}
              </Alert>
            ) : null}
            <ScheduleStep />
          </Stack>
        );
      case 'mailboxes':
        return (
          <Stack spacing={2}>
            {saveError ? (
              <Alert severity="error" className="rounded-2xl">
                {saveError}
              </Alert>
            ) : null}
            <MailboxesStep />
          </Stack>
        );
      default:
        return null;
    }
  }

  return (
    <FormProvider {...form}>
      <Stack spacing={3} className="pb-28">
        <SettingsNavButton
          href="/email/campaigns"
          label="Back to campaigns"
          onClick={(event) => void handleBackToCampaigns(event)}
        />

        <Box>
          <Typography
            variant="caption"
            color="text.secondary"
            className="mb-1 block font-medium"
          >
            Step {activeStepIndex + 1} of {STEP_COUNT}
          </Typography>
          <Typography variant="h4" component="h1" className="font-bold">
            {isResumeMode ? 'Continue Campaign' : 'New Campaign'}
          </Typography>
          <Typography variant="body1" color="text.secondary" className="mt-1">
            {activeStep.subtitle}
          </Typography>
        </Box>

        <CampaignWizardStepper activeStepIndex={activeStepIndex} />

        <Card className="dashboard-panel rounded-2xl shadow-none">
          <CardContent className="p-4 md:p-6">{renderStepContent()}</CardContent>
        </Card>
      </Stack>

      <Box className="dashboard-fixed-footer">
        <Box className="dashboard-chrome-x flex w-full items-center justify-between gap-4 py-4">
          <Typography variant="body2" color="text.secondary" className="hidden sm:block">
            Step {activeStepIndex + 1} of {STEP_COUNT} · {activeStep.label}
          </Typography>

          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', ml: { xs: 'auto', sm: 0 } }}
          >
            {!isFirstStep ? (
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={handleBack}
                disabled={isSaving || isDeleting}
                className="rounded-2xl px-4"
              >
                Back
              </Button>
            ) : null}

            {showDeleteDraft ? (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteOpen(true)}
                disabled={isSaving || isDeleting}
                className="rounded-2xl px-4"
              >
                Delete draft
              </Button>
            ) : null}

            <Button
              variant="outlined"
              onClick={() => void handleExit()}
              disabled={isSaving || isDeleting}
              className="rounded-2xl px-4"
            >
              Cancel
            </Button>

            {isLastStep ? (
              <Button
                variant="contained"
                onClick={() => void handleFinish()}
                disabled={isSaving || isDeleting}
                className="rounded-2xl px-5 shadow-primary-soft"
              >
                {isSaving ? 'Scheduling…' : 'Schedule campaign'}
              </Button>
            ) : (
              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                onClick={() => void handleNext()}
                disabled={isSaving || isDeleting}
                className="rounded-2xl px-5 shadow-primary-soft"
              >
                {getContinueLabel(activeStepIndex, isSaving)}
              </Button>
            )}
          </Stack>
        </Box>
      </Box>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete draft"
        description={
          <>
            Delete this campaign draft permanently? This action cannot be undone.
          </>
        }
        variant="warning"
        confirmLabel="Delete draft"
        isLoading={isDeleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void handleDeleteDraft()}
      />
    </FormProvider>
  );
}
