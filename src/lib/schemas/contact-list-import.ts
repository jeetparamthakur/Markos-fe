import { z } from 'zod';

export const additionalFieldMappingSchema = z.object({
  key: z.string().trim().min(1, 'Field name is required').max(64),
  sourceColumn: z.string().trim().min(1, 'Select a source column'),
  secondarySourceColumn: z.string().optional(),
});

export const fieldMappingSchema = z
  .object({
    email: z.string().trim().min(1, 'Email column is required'),
    additionalFields: z.array(additionalFieldMappingSchema),
  })
  .superRefine((mapping, context) => {
    const allSlots: string[] = [mapping.email];

    for (const field of mapping.additionalFields) {
      allSlots.push(field.sourceColumn);

      if (field.secondarySourceColumn?.trim()) {
        allSlots.push(field.secondarySourceColumn);
      }
    }

    const seen = new Set<string>();
    for (const column of allSlots) {
      const trimmed = column.trim();
      if (!trimmed) {
        continue;
      }

      if (seen.has(trimmed)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Column "${trimmed}" is mapped more than once`,
          path: ['email'],
        });
        return;
      }

      seen.add(trimmed);
    }

    const keys = new Set<string>();
    mapping.additionalFields.forEach((field, index) => {
      const normalizedKey = field.key.trim().toLowerCase();
      if (!normalizedKey) {
        return;
      }

      if (keys.has(normalizedKey)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Field names must be unique',
          path: ['additionalFields', index, 'key'],
        });
        return;
      }

      keys.add(normalizedKey);

      if (
        field.secondarySourceColumn?.trim() &&
        field.secondarySourceColumn.trim() === field.sourceColumn.trim()
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Merge column must differ from the primary column',
          path: ['additionalFields', index, 'secondarySourceColumn'],
        });
      }
    });
  });

export const listImportStep1Schema = z.object({
  name: z.string().trim().min(1, 'List name is required').max(255),
});

export const listImportWizardSchema = listImportStep1Schema.extend({
  fieldMapping: fieldMappingSchema,
});

export type AdditionalFieldMappingFormValues = z.infer<
  typeof additionalFieldMappingSchema
>;
export type FieldMappingFormValues = z.infer<typeof fieldMappingSchema>;
export type ListImportWizardFormValues = z.infer<typeof listImportWizardSchema>;

export const LIST_IMPORT_WIZARD_DEFAULT_VALUES: ListImportWizardFormValues = {
  name: '',
  fieldMapping: {
    email: '',
    additionalFields: [],
  },
};

export const LIST_IMPORT_WIZARD_STEPS = [
  { id: 'upload', label: 'Upload file' },
  { id: 'mapping', label: 'Map fields' },
  { id: 'review', label: 'Review & import' },
] as const;

export type ListImportWizardStepId =
  (typeof LIST_IMPORT_WIZARD_STEPS)[number]['id'];
