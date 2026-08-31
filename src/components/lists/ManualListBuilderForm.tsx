'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import CrmProspectSyncToggle from '@/components/email/campaigns/create/CrmProspectSyncToggle';
import ManualListColumnEditor from '@/components/lists/ManualListColumnEditor';
import ManualListDataGrid from '@/components/lists/ManualListDataGrid';
import { FormTextField, SubmitButton } from '@/components/ui';
import { useManualLists } from '@/hooks/useManualLists';
import { getApiErrorMessage } from '@/lib/api';
import { resolveManualListColumnKeys } from '@/lib/lists/column-utils';
import {
  buildManualListCreatePayload,
  detectManualListProspectFieldMapping,
} from '@/lib/lists/manual-list-payload';
import type { ProspectSyncResult } from '@/lib/lists/types';
import {
  MANUAL_LIST_BUILDER_DEFAULT_VALUES,
  manualListBuilderSchema,
  type ManualListBuilderFormValues,
} from '@/lib/schemas/manual-list';

export interface ManualListBuilderSuccessResult {
  type: 'manual';
  id: string;
  name: string;
  count: number;
  prospectSync?: ProspectSyncResult;
}

interface ManualListBuilderFormProps {
  embedded?: boolean;
  syncToProspects: boolean;
  onSyncToProspectsChange: (value: boolean) => void;
  showCrmToggle: boolean;
  onCancel: () => void;
  onSuccess: (result: ManualListBuilderSuccessResult) => void;
}

export default function ManualListBuilderForm({
  embedded = false,
  syncToProspects,
  onSyncToProspectsChange,
  showCrmToggle,
  onCancel,
  onSuccess,
}: ManualListBuilderFormProps) {
  const { createList } = useManualLists();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ManualListBuilderFormValues>({
    resolver: zodResolver(manualListBuilderSchema),
    defaultValues: MANUAL_LIST_BUILDER_DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const rawColumns = useWatch({ control: form.control, name: 'columns' });

  const prospectFieldMapping = useMemo(() => {
    const columns = rawColumns ?? [];
    const resolvedColumns = resolveManualListColumnKeys(
      columns.map((column) => column.label),
    );

    return detectManualListProspectFieldMapping(
      columns.map((column, index) => ({
        label: column.label,
        key: resolvedColumns[index]?.key,
      })),
    );
  }, [rawColumns]);

  const crmToggleDisabled = !prospectFieldMapping;
  const crmToggleDisabledReason =
    'Add a column labeled Email before syncing to CRM Prospects.';

  async function handleSubmit(values: ManualListBuilderFormValues) {
    setSaveError(null);
    setIsSaving(true);

    try {
      const payload = buildManualListCreatePayload(values, {
        syncToProspects: syncToProspects && Boolean(prospectFieldMapping),
        prospectFieldMapping: prospectFieldMapping ?? undefined,
      });
      const result = await createList(payload);

      onSuccess({
        type: 'manual',
        id: result.id,
        name: result.name,
        count: result.rowCount,
        prospectSync: result.prospectSync,
      });
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Failed to create list'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <FormProvider {...form}>
      <Box
        component="form"
        onSubmit={form.handleSubmit(handleSubmit)}
        noValidate
      >
        <Stack spacing={embedded ? 2.5 : 3}>
          {saveError ? (
            <Alert severity="error" className="rounded-2xl">
              {saveError}
            </Alert>
          ) : null}

          <Stack spacing={2}>
            {!embedded ? (
              <Typography variant="h6" className="font-bold">
                List details
              </Typography>
            ) : null}
            <FormTextField name="name" control={form.control} label="List name" />
          </Stack>

          <ManualListColumnEditor />
          <ManualListDataGrid />

          {showCrmToggle ? (
            <Box className="rounded-2xl border border-border bg-surface px-4 py-3">
              <CrmProspectSyncToggle
                checked={syncToProspects}
                onChange={onSyncToProspectsChange}
                disabled={crmToggleDisabled}
                disabledReason={crmToggleDisabledReason}
              />
            </Box>
          ) : null}

          <Stack
            direction={{ xs: 'column-reverse', sm: 'row' }}
            spacing={1.5}
            sx={{ justifyContent: 'flex-end' }}
          >
            <Button
              type="button"
              variant="outlined"
              onClick={onCancel}
              className="rounded-2xl px-5 py-2.5"
            >
              Cancel
            </Button>
            <SubmitButton
              type="submit"
              label="Create list"
              loading={isSaving}
            />
          </Stack>
        </Stack>
      </Box>
    </FormProvider>
  );
}
