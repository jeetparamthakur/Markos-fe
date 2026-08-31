import type { ContactListFieldMapping } from '@/lib/email/lists/types';
import type { ListImportWizardFormValues } from '@/lib/schemas/contact-list-import';

export function buildContactListFieldMappingPayload(
  values: ListImportWizardFormValues,
): ContactListFieldMapping {
  return {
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
  };
}
