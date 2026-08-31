'use client';

import FormsRegistryList from '@/components/forms/FormsRegistryList';
import { useFormRegistry } from '@/hooks/useForms';
import { useOrgPath } from '@/hooks/useOrgPath';

export default function OrgFormsSettingsContent() {
  const toOrgPath = useOrgPath();
  const { data, isLoading, error } = useFormRegistry();

  return (
    <FormsRegistryList
      forms={data?.forms ?? []}
      mode="org"
      isLoading={isLoading}
      errorMessage={error ? 'Unable to load forms.' : null}
      buildEditHref={(formKey) =>
        toOrgPath(`/settings/forms/${encodeURIComponent(formKey)}`)
      }
      heroTitle="Forms"
      heroDescription="Extend platform form baselines with custom fields for this organization. Only the platform owner can manage these extensions."
      heroOverline="Workspace"
      editActionLabel="Extend"
      filterExtendableOnly
    />
  );
}
