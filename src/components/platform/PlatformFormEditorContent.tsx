'use client';

import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import FormEditorShell from '@/components/forms/FormEditorShell';
import FormSchemaEditor from '@/components/forms/FormSchemaEditor';
import { useNotify } from '@/hooks/useNotify';
import {
  useFormMutations,
  usePlatformFormRegistry,
  usePlatformFormSchema,
} from '@/hooks/useForms';
import { getApiErrorMessage } from '@/lib/api';
import type { UpdateFormSchemaInput } from '@/lib/forms/types';

interface PlatformFormEditorContentProps {
  formKey: string;
}

export default function PlatformFormEditorContent({
  formKey,
}: PlatformFormEditorContentProps) {
  const router = useRouter();
  const { notifyError, notifySuccess } = useNotify();
  const { data, isLoading, error, refetch } = usePlatformFormSchema(formKey);
  const { data: registryData } = usePlatformFormRegistry();
  const { updatePlatformSchema, isUpdatingPlatform } = useFormMutations(formKey);

  const registryItem = useMemo(
    () => registryData?.forms.find((form) => form.key === formKey),
    [formKey, registryData?.forms],
  );

  async function handleSave(input: UpdateFormSchemaInput) {
    try {
      await updatePlatformSchema(input);
      await refetch();
      notifySuccess('Platform form baseline saved');
    } catch (saveError) {
      notifyError(getApiErrorMessage(saveError, 'Unable to save form schema'));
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
      mode="platform"
      formKey={formKey}
      formLabel={registryItem?.label ?? formKey}
      formModule={registryItem?.module}
      formType={registryItem?.formType}
      fieldCount={data.fields.length}
      rootHref="/platform"
      rootLabel="Platform"
      listHref="/platform/forms"
      listLabel="Forms"
    >
      <FormSchemaEditor
        key={`${formKey}-${data.version ?? 0}`}
        formKey={formKey}
        fields={data.fields}
        mode="platform"
        isSubmitting={isUpdatingPlatform}
        onCancel={() => router.push('/platform/forms')}
        onSubmit={handleSave}
      />
    </FormEditorShell>
  );
}
