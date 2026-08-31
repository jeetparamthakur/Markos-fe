import type { MailboxProvider } from '@/lib/email/mailbox-types';

export interface MailboxProviderOption {
  id: MailboxProvider;
  label: string;
  description: string;
  monogram: string;
  accent: string;
}

export const MAILBOX_PROVIDER_OPTIONS: MailboxProviderOption[] = [
  {
    id: 'gmail',
    label: 'Gmail',
    description: 'Email & password on this page',
    monogram: 'G',
    accent: '#EA4335',
  },
  {
    id: 'outlook',
    label: 'Outlook',
    description: 'Email & password on this page',
    monogram: 'O',
    accent: '#0078D4',
  },
  {
    id: 'brevo',
    label: 'Brevo',
    description: 'Connect with API key',
    monogram: 'B',
    accent: '#0B996E',
  },
  {
    id: 'smtp',
    label: 'Custom SMTP',
    description: 'Bring your own server',
    monogram: 'S',
    accent: '#4338CA',
  },
];

export const DAILY_SEND_LIMIT_PRESETS = [25, 50, 100, 250] as const;
