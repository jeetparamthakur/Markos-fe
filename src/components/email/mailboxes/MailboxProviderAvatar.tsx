'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {
  MailboxProviderLogo,
  mailboxProviderUsesLogo,
} from '@/components/email/mailboxes/MailboxProviderLogo';
import { getMailboxProviderOption } from '@/lib/email/mailbox-display';
import type { MailboxProvider } from '@/lib/email/mailbox-types';

interface MailboxProviderAvatarProps {
  provider: MailboxProvider;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASS: Record<NonNullable<MailboxProviderAvatarProps['size']>, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export default function MailboxProviderAvatar({
  provider,
  size = 'md',
}: MailboxProviderAvatarProps) {
  const option = getMailboxProviderOption(provider);
  const usesLogo = mailboxProviderUsesLogo(provider);

  return (
    <Box
      className={`mailbox-provider-avatar flex shrink-0 items-center justify-center rounded-xl border border-surface-border ${
        usesLogo ? 'bg-white dark:bg-slate-900' : 'font-bold text-white'
      } ${SIZE_CLASS[size]}`}
      style={usesLogo ? undefined : { backgroundColor: option.accent }}
      aria-hidden
    >
      {usesLogo ? (
        <MailboxProviderLogo provider={provider} size={size} />
      ) : (
        <Typography
          component="span"
          className="font-bold leading-none text-white"
          style={{ fontSize: size === 'sm' ? '0.75rem' : size === 'lg' ? '1rem' : '0.875rem' }}
        >
          {option.monogram}
        </Typography>
      )}
    </Box>
  );
}
