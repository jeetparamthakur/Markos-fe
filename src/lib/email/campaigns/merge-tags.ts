export interface MergeTagDefinition {
  label: string;
  token: string;
}

export const MERGE_TAGS: MergeTagDefinition[] = [
  { label: 'First Name', token: 'first_name' },
  { label: 'Last Name', token: 'last_name' },
  { label: 'Full Name', token: 'full_name' },
  { label: 'Company', token: 'company' },
  { label: 'Role', token: 'role' },
  { label: 'Email', token: 'email' },
  { label: 'City', token: 'city' },
  { label: 'Country', token: 'country' },
  { label: 'Sender Name', token: 'sender_name' },
  { label: 'Unsubscribe', token: 'unsubscribe' },
];

export const MERGE_TAG_PREVIEW_VALUES: Record<string, string> = {
  first_name: 'Alex',
  last_name: 'Rivera',
  full_name: 'Alex Rivera',
  company: 'Acme Insurance',
  role: 'Operations Manager',
  email: 'alex@acme.com',
  city: 'Mumbai',
  country: 'India',
  sender_name: 'Jordan Lee',
  unsubscribe: '[Unsubscribe link]',
};

export function formatMergeToken(token: string): string {
  return `{{${token}}}`;
}

export function insertAtCursor(
  value: string,
  insertion: string,
  selectionStart: number,
  selectionEnd: number,
): { nextValue: string; nextCursor: number } {
  const nextValue =
    value.slice(0, selectionStart) + insertion + value.slice(selectionEnd);
  const nextCursor = selectionStart + insertion.length;

  return { nextValue, nextCursor };
}

export function renderMergeTagPreview(content: string): string {
  return content.replace(/\{\{(\w+)\}\}/g, (match, token: string) => {
    return MERGE_TAG_PREVIEW_VALUES[token] ?? match;
  });
}
