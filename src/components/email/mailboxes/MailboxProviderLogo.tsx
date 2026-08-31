import type { MailboxProvider } from '@/lib/email/mailbox-types';

interface LogoProps {
  className?: string;
}

export function GmailLogo({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.287 24 3.442 24 5.457z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function OutlookLogo({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M24 7.387v10.478c0 .23-.08.424-.238.576a.792.792 0 0 1-.577.238h-8.214v-6.79h6.125L12 11.098 8.404 8.889h6.125V1.59H23.18a.79.79 0 0 1 .577.238c.158.152.238.347.238.576V7.39zm-9.75 4.853L1.667 19.023A1.59 1.59 0 0 1 0 17.645V6.355a1.59 1.59 0 0 1 1.667-1.378L14.25 11.76v.48z"
        fill="#0078D4"
      />
    </svg>
  );
}

const LOGO_SIZE_CLASS = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
} as const;

interface MailboxProviderLogoProps {
  provider: MailboxProvider;
  size?: keyof typeof LOGO_SIZE_CLASS;
  className?: string;
}

export function MailboxProviderLogo({
  provider,
  size = 'md',
  className,
}: MailboxProviderLogoProps) {
  const sizeClass = LOGO_SIZE_CLASS[size];
  const combinedClass = className ? `${sizeClass} ${className}` : sizeClass;

  if (provider === 'gmail') {
    return <GmailLogo className={combinedClass} />;
  }

  if (provider === 'outlook') {
    return <OutlookLogo className={combinedClass} />;
  }

  return null;
}

export function mailboxProviderUsesLogo(provider: MailboxProvider): boolean {
  return provider === 'gmail' || provider === 'outlook';
}
