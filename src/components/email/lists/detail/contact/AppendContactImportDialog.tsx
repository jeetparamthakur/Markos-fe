'use client';

import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import MapFieldsStep from '@/components/email/lists/import/steps/MapFieldsStep';
import ReviewStep from '@/components/email/lists/import/steps/ReviewStep';
import { contactListService, getApiErrorMessage } from '@/lib/api';
import { buildSuggestedAdditionalFields } from '@/lib/email/lists/field-mapping-utils';
import type {
  ContactListAppendImportInput,
  ContactListFieldSchema,
} from '@/lib/email/lists/detail-types';
import type { ContactListImportPreview } from '@/lib/email/lists/types';
import {
  LIST_IMPORT_WIZARD_DEFAULT_VALUES,
  listImportWizardSchema,
  type ListImportWizardFormValues,
} from '@/lib/schemas/contact-list-import';

function buildAppendMappingFromSchema(
  preview: ContactListImportPreview,
  fieldSchema: ContactListFieldSchema,
): ListImportWizardFormValues['fieldMapping'] {
  const columnsLower = new Map(
    preview.columns.map((column) => [column.toLowerCase(), column]),
  );

  const emailColumn =
    columnsLower.get(fieldSchema.email.label.toLowerCase()) ??
    preview.suggestedMapping.email ??
    '';

  const additionalFields = fieldSchema.fields.map((field) => {
    const matchedColumn =
      columnsLower.get(field.label.toLowerCase()) ??
      columnsLower.get(field.key.toLowerCase()) ??
      '';

    return {
      key: field.key,
      sourceColumn: matchedColumn,
      secondarySourceColumn: '',
    };
  });

  if (additionalFields.length === 0) {
    return {
      email: emailColumn,
      additionalFields: buildSuggestedAdditionalFields(
        preview.suggestedMapping,
      ),
    };
  }

  return {
    email: emailColumn,
    additionalFields,
  };
}

interface AppendContactImportDialogProps {
  open: boolean;
  listId: string;
  fieldSchema: ContactListFieldSchema;
  isSubmitting: boolean;
  onClose: () => void;
  onComplete: () => Promise<void>;
}

export default function AppendContactImportDialog({
  open,
  listId,
  fieldSchema,
  isSubmitting,
  onClose,
  onComplete,
}: AppendContactImportDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ContactListImportPreview | null>(null);
  const [step, setStep] = useState<'upload' | 'map' | 'review'>('upload');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ListImportWizardFormValues>({
    resolver: zodResolver(listImportWizardSchema),
    defaultValues: LIST_IMPORT_WIZARD_DEFAULT_VALUES,
    mode: 'onTouched',
  });
  const watchedValues = useWatch({ control: form.control });

  function handleClose() {
    setSelectedFile(null);
    setPreview(null);
    setStep('upload');
    setError(null);
    form.reset(LIST_IMPORT_WIZARD_DEFAULT_VALUES);
    onClose();
  }

  async function handleFileSelect(file: File) {
    setError(null);
    setSelectedFile(file);
    setIsPreviewLoading(true);

    try {
      const previewResult = await contactListService.previewAppendImport(
        listId,
        file,
      );
      setPreview(previewResult);
      form.setValue(
        'fieldMapping',
        buildAppendMappingFromSchema(previewResult, fieldSchema),
      );
      form.setValue('name', 'Existing list');
      setStep('map');
    } catch (uploadError) {
      setError(getApiErrorMessage(uploadError, 'Unable to preview file'));
    } finally {
      setIsPreviewLoading(false);
    }
  }

  async function handleImport() {
    if (!selectedFile || !preview) {
      return;
    }

    setError(null);
    const values = form.getValues();
    const payload: ContactListAppendImportInput = {
      fieldMapping: {
        email: values.fieldMapping.email.trim(),
        additionalFields: values.fieldMapping.additionalFields
          .filter((field) => field.key.trim() && field.sourceColumn.trim())
          .map((field) => ({
            key: field.key.trim(),
            sourceColumn: field.sourceColumn.trim(),
            ...(field.secondarySourceColumn?.trim()
              ? { secondarySourceColumn: field.secondarySourceColumn.trim() }
              : {}),
          })),
      },
    };

    try {
      await contactListService.appendImport(listId, selectedFile, payload);
      await onComplete();
      handleClose();
    } catch (importError) {
      setError(getApiErrorMessage(importError, 'Unable to import contacts'));
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
      <DialogTitle>Bulk upload contacts</DialogTitle>
      <DialogContent>
        <Stack spacing={2} className="pt-1">
          {error ? (
            <Alert severity="error" className="rounded-2xl">
              {error}
            </Alert>
          ) : null}

          {step === 'upload' ? (
            <Box className="rounded-2xl border border-dashed border-border p-6 text-center">
              <UploadFileOutlinedIcon className="mb-2 text-text-secondary" />
              <Typography variant="body2" color="text.secondary" className="mb-3">
                Upload a CSV or Excel file to append contacts to this list.
              </Typography>
              <Button variant="outlined" component="label" disabled={isPreviewLoading}>
                {isPreviewLoading ? 'Previewing…' : 'Choose file'}
                <input
                  hidden
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void handleFileSelect(file);
                    }
                  }}
                />
              </Button>
            </Box>
          ) : null}

          {step !== 'upload' && preview ? (
            <FormProvider {...form}>
              {step === 'map' ? <MapFieldsStep preview={preview} /> : null}
              {step === 'review' && selectedFile && watchedValues ? (
                <ReviewStep
                  preview={preview}
                  selectedFile={selectedFile}
                  values={watchedValues as ListImportWizardFormValues}
                />
              ) : null}
            </FormProvider>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions className="px-6 pb-4">
        <Button onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        {step === 'map' ? (
          <Button variant="contained" onClick={() => setStep('review')}>
            Review
          </Button>
        ) : null}
        {step === 'review' ? (
          <Button
            variant="contained"
            onClick={() => void handleImport()}
            disabled={isSubmitting}
          >
            Import contacts
          </Button>
        ) : null}
      </DialogActions>
    </Dialog>
  );
}
