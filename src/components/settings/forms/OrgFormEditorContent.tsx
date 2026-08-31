'use client';

import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import FormEditorShell from '@/components/forms/FormEditorShell';
import FormSchemaEditor from '@/components/forms/FormSchemaEditor';
import { useNotify } from '@/hooks/useNotify';
import { useFormMutations, useFormRegistry, useFormSchema } from '@/hooks/useForms';
import { useOrgPath } from '@/hooks/useOrgPath';
import { getApiErrorMessage } from '@/lib/api';
import type { UpdateFormSchemaInput } from '@/lib/forms/types';

interface OrgFormEditorContentProps {
  formKey: string;
}

export default function OrgFormEditorContent({ formKey }: OrgFormEditorContentProps) {
  const router = useRouter();
  const toOrgPath = useOrgPath();
  const { notifyError, notifySuccess } = useNotify();
  const { data, isLoading, error, refetch } = useFormSchema(formKey);
  const { data: registryData } = useFormRegistry();
  const { updateOrgSchema, isUpdatingOrg } = useFormMutations(formKey);

  const registryItem = useMemo(
    () => registryData?.forms.find((form) => form.key === formKey),
    [formKey, registryData?.forms],
  );

  async function handleSave(input: UpdateFormSchemaInput) {
    try {
      await updateOrgSchema(input);
      await refetch();
      notifySuccess('Form extensions saved');
    } catch (saveError) {
      notifyError(getApiErrorMessage(saveError, 'Unable to save form extensions'));
    }
  }

  if (isLoading) {
    return (
      <Typography variant="body2" color="text.secondary">
        Loading form schema...
      </Typography>
    );
  }

  if (error || !data) {
    return (
      <Alert severity="error" className="rounded-2xl">
        Unable to load form schema.
      </Alert>
    );
  }

  return (
    <FormEditorShell
      mode="org"
      formKey={formKey}
      formLabel={registryItem?.label ?? formKey}
      formModule={registryItem?.module}
      formType={registryItem?.formType}
      fieldCount={data.fields.length}
      rootHref={toOrgPath('/settings')}
      rootLabel="Settings"
      listHref={toOrgPath('/settings/forms')}
      listLabel="Forms"
    >
      <FormSchemaEditor
        key={`${formKey}-${data.version ?? 0}`}
        formKey={formKey}
        fields={data.fields}
        fieldKeysInUse={data.fieldKeysInUse}
        mode="org"
        isSubmitting={isUpdatingOrg}
        onCancel={() => router.push(toOrgPath('/settings/forms'))}
        onSubmit={handleSave}
      />
    </FormEditorShell>
  );
}
