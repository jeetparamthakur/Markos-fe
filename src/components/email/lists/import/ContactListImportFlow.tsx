'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import CrmProspectSyncToggle from '@/components/email/campaigns/create/CrmProspectSyncToggle';
import ListImportStepper from '@/components/email/lists/import/ListImportStepper';
import MapFieldsStep from '@/components/email/lists/import/steps/MapFieldsStep';
import ReviewStep from '@/components/email/lists/import/steps/ReviewStep';
import UploadStep from '@/components/email/lists/import/steps/UploadStep';
import { useContactLists } from '@/hooks/useContactLists';
import { contactListService, getApiErrorMessage } from '@/lib/api';
import { buildSuggestedAdditionalFields } from '@/lib/email/lists/field-mapping-utils';
import { buildContactListFieldMappingPayload } from '@/lib/email/lists/import-utils';
import type {
  ContactListImportPreview,
  ProspectSyncResult,
} from '@/lib/email/lists/types';
import {
  LIST_IMPORT_WIZARD_DEFAULT_VALUES,
  LIST_IMPORT_WIZARD_STEPS,
  listImportStep1Schema,
  listImportWizardSchema,
  type ListImportWizardFormValues,
} from '@/lib/schemas/contact-list-import';

export interface ContactListImportSuccessResult {
  type: 'contact';
  id: string;
  name: string;
  count: number;
  prospectSync?: ProspectSyncResult;
}

interface ContactListImportFlowProps {
  embedded?: boolean;
  syncToProspects: boolean;
  onSyncToProspectsChange: (value: boolean) => void;
  showCrmToggle: boolean;
  onCancel: () => void;
  onSuccess: (result: ContactListImportSuccessResult) => void;
}

export default function ContactListImportFlow({
  embedded = false,
  syncToProspects,
  onSyncToProspectsChange,
  showCrmToggle,
  onCancel,
  onSuccess,
}: ContactListImportFlowProps) {
  const { importList } = useContactLists();
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ContactListImportPreview | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ListImportWizardFormValues>({
    resolver: zodResolver(listImportWizardSchema),
    defaultValues: LIST_IMPORT_WIZARD_DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const activeStep = LIST_IMPORT_WIZARD_STEPS[activeStepIndex];
  const isFirstStep = activeStepIndex === 0;
  const isLastStep = activeStepIndex === LIST_IMPORT_WIZARD_STEPS.length - 1;

  async function handleFileSelect(file: File) {
    setSaveError(null);
    setSelectedFile(file);
    setIsPreviewLoading(true);

    try {
      const previewResult = await contactListService.previewImport(file);
      setPreview(previewResult);

      form.setValue('fieldMapping.email', previewResult.suggestedMapping.email ?? '');
      form.setValue(
        'fieldMapping.additionalFields',
        buildSuggestedAdditionalFields(previewResult.suggestedMapping),
      );

      if (activeStepIndex === 0) {
        setActiveStepIndex(1);
      }
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Unable to preview file'));
      setPreview(null);
    } finally {
      setIsPreviewLoading(false);
    }
  }

  async function handleNext() {
    setSaveError(null);

    if (isFirstStep) {
      const isValid = await form.trigger(['name']);

      if (!isValid) {
        return;
      }

      if (!selectedFile || !preview) {
        setSaveError('Upload a file to continue.');
        return;
      }

      setActiveStepIndex(1);
      return;
    }

    if (activeStep.id === 'mapping') {
      const isValid = await form.trigger(['fieldMapping']);

      if (!isValid) {
        return;
      }

      setActiveStepIndex(2);
    }
  }

  function handleBack() {
    setSaveError(null);
    setActiveStepIndex((current) => Math.max(current - 1, 0));
  }

  async function handleImport() {
    setSaveError(null);

    if (!selectedFile || !preview) {
      setSaveError('Upload a file before importing.');
      return;
    }

    const isValid = await form.trigger();

    if (!isValid) {
      return;
    }

    setIsSaving(true);

    try {
      const values = form.getValues();
      const result = await importList(selectedFile, {
        name: values.name.trim(),
        fieldMapping: buildContactListFieldMappingPayload(values),
        syncToProspects,
      });

      onSuccess({
        type: 'contact',
        id: result.list.id,
        name: result.list.name,
        count: result.importedCount,
        prospectSync: result.prospectSync,
      });
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Unable to import list'));
    } finally {
      setIsSaving(false);
    }
  }

  const watchedName = useWatch({ control: form.control, name: 'name' }) ?? '';

  const step1Valid = listImportStep1Schema.safeParse({
    name: watchedName,
  }).success;

  return (
    <Stack spacing={embedded ? 2.5 : 4}>
      <ListImportStepper activeStepIndex={activeStepIndex} />

      {saveError ? <Alert severity="error">{saveError}</Alert> : null}

      <FormProvider {...form}>
        {activeStep.id === 'upload' ? (
          <UploadStep
            selectedFile={selectedFile}
            onFileSelect={handleFileSelect}
            isPreviewLoading={isPreviewLoading}
          />
        ) : null}

        {activeStep.id === 'mapping' && preview ? (
          <MapFieldsStep preview={preview} />
        ) : null}

        {activeStep.id === 'review' && preview && selectedFile ? (
          <Stack spacing={2.5}>
            <ReviewStep
              preview={preview}
              selectedFile={selectedFile}
              values={form.getValues()}
            />
            {showCrmToggle ? (
              <Box className="rounded-2xl border border-border bg-surface px-4 py-3">
                <CrmProspectSyncToggle
                  checked={syncToProspects}
                  onChange={onSyncToProspectsChange}
                />
              </Box>
            ) : null}
          </Stack>
        ) : null}
      </FormProvider>

      <Stack
        direction={{ xs: 'column-reverse', sm: 'row' }}
        spacing={1.5}
        sx={{ justifyContent: 'space-between' }}
      >
        <Button
          type="button"
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={isFirstStep ? onCancel : handleBack}
          className="rounded-xl"
        >
          {isFirstStep ? 'Cancel' : 'Back'}
        </Button>

        {isLastStep ? (
          <Button
            type="button"
            variant="contained"
            onClick={handleImport}
            disabled={isSaving}
            className="rounded-xl px-5 shadow-primary-soft"
          >
            {isSaving ? 'Creating...' : 'Create list'}
          </Button>
        ) : (
          <Button
            type="button"
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            onClick={handleNext}
            disabled={
              isFirstStep ? !step1Valid || !selectedFile || isPreviewLoading : false
            }
            className="rounded-xl px-5 shadow-primary-soft"
          >
            {activeStep.id === 'upload' ? 'Next: Map fields →' : 'Next: Review →'}
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
