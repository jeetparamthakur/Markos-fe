import type {
  AdditionalFieldMapping,
  ContactListFieldMapping,
  SuggestedFieldMapping,
} from '@/lib/email/lists/types';

export type FieldMappingFormShape = ContactListFieldMapping;

export interface UsedColumnExclude {
  rowIndex?: number;
  field?: 'email' | 'primary' | 'secondary';
}

const RESERVED_KEY_ALIASES: Record<
  string,
  'firstName' | 'lastName' | 'company' | 'phone'
> = {
  firstname: 'firstName',
  lastname: 'lastName',
  company: 'company',
  phone: 'phone',
};

export function normalizeFieldKey(key: string): string {
  return key.trim().toLowerCase().replace(/[\s_-]+/g, '');
}

export function mergeColumnValues(
  primary: string | undefined,
  secondary: string | undefined,
): string {
  const parts = [primary, secondary]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));

  return parts.join(' ');
}

export function readMergedValue(
  row: Record<string, string>,
  sourceColumn: string,
  secondarySourceColumn?: string,
): string {
  const primary = (row[sourceColumn] ?? '').trim();
  const secondary = secondarySourceColumn
    ? (row[secondarySourceColumn] ?? '').trim()
    : '';

  return mergeColumnValues(primary, secondary);
}

export function collectUsedSourceColumns(
  mapping: FieldMappingFormShape,
  exclude?: UsedColumnExclude,
): Set<string> {
  const used = new Set<string>();

  if (mapping.email.trim()) {
    used.add(mapping.email);
  }

  mapping.additionalFields.forEach((field, index) => {
    const isExcludedRow = exclude?.rowIndex === index;

    if (
      field.sourceColumn.trim() &&
      !(isExcludedRow && exclude?.field === 'primary')
    ) {
      used.add(field.sourceColumn);
    }

    if (
      field.secondarySourceColumn?.trim() &&
      !(isExcludedRow && exclude?.field === 'secondary')
    ) {
      used.add(field.secondarySourceColumn);
    }
  });

  if (exclude?.field === 'email' && mapping.email.trim()) {
    used.delete(mapping.email);
  }

  return used;
}

export function buildSuggestedAdditionalFields(
  suggestedMapping: SuggestedFieldMapping,
): AdditionalFieldMapping[] {
  const suggestions: Array<{ key: string; sourceColumn?: string }> = [
    { key: 'firstName', sourceColumn: suggestedMapping.firstName },
    { key: 'lastName', sourceColumn: suggestedMapping.lastName },
    { key: 'company', sourceColumn: suggestedMapping.company },
    { key: 'phone', sourceColumn: suggestedMapping.phone },
  ];

  return suggestions
    .filter(
      (suggestion): suggestion is { key: string; sourceColumn: string } =>
        Boolean(suggestion.sourceColumn?.trim()),
    )
    .map((suggestion) => ({
      key: suggestion.key,
      sourceColumn: suggestion.sourceColumn,
      secondarySourceColumn: '',
    }));
}

export function buildMappedPreviewRow(
  sampleRow: Record<string, string>,
  mapping: FieldMappingFormShape,
): Record<string, string> {
  const result: Record<string, string> = {
    Email: sampleRow[mapping.email]?.trim() || '—',
  };

  for (const field of mapping.additionalFields) {
    if (!field.key.trim() || !field.sourceColumn.trim()) {
      continue;
    }

    const value = readMergedValue(
      sampleRow,
      field.sourceColumn,
      field.secondarySourceColumn?.trim() || undefined,
    );

    result[field.key.trim()] = value || '—';
  }

  return result;
}

export function formatSourceColumnLabel(
  sourceColumn: string,
  secondarySourceColumn?: string,
): string {
  if (secondarySourceColumn?.trim()) {
    return `${sourceColumn} + ${secondarySourceColumn}`;
  }

  return sourceColumn;
}

export function isReservedStandardKey(key: string): boolean {
  const normalized = normalizeFieldKey(key);
  return normalized in RESERVED_KEY_ALIASES;
}

export function getReservedStandardKey(
  key: string,
): 'firstName' | 'lastName' | 'company' | 'phone' | null {
  const normalized = normalizeFieldKey(key);
  return RESERVED_KEY_ALIASES[normalized] ?? null;
}
