const GMAIL_CONNECTION_PATTERNS = [
  'could not connect to gmail',
  'gmail password is required',
  'gmail rejected the email or password',
];

const OUTLOOK_CONNECTION_PATTERNS = [
  'could not connect to outlook',
  'outlook password is required',
];

const DUPLICATE_EMAIL_PATTERNS = [
  'mailbox with this email already exists',
];

const CAMPAIGN_REFERENCE_PATTERNS = [
  'assigned to one or more email campaigns',
];

export function getMailboxErrorMessage(
  rawMessage: string,
  fallback = 'Something went wrong. Please try again.',
): string {
  const normalized = rawMessage.trim().toLowerCase();

  if (!normalized) {
    return fallback;
  }

  if (normalized.includes('gmail does not accept regular login passwords')) {
    return 'Gmail does not accept regular login passwords for sending. Turn on 2-Step Verification on the sender account, create a 16-character App Password, and paste it here.';
  }

  if (GMAIL_CONNECTION_PATTERNS.some((pattern) => normalized.includes(pattern))) {
    return 'We couldn’t sign in to Gmail with that email and password. Double-check both, or switch on 2-Step Verification and use an App Password.';
  }

  if (normalized.includes('gmail requires an app password')) {
    return 'This Gmail account needs an App Password. Turn on 2-Step Verification in the form and paste the App Password for the sender email you entered.';
  }

  if (normalized.includes('could not reach gmail smtp')) {
    return 'Could not reach Gmail’s servers. Check your internet connection and try again.';
  }

  if (OUTLOOK_CONNECTION_PATTERNS.some((pattern) => normalized.includes(pattern))) {
    return 'We couldn’t sign in to Outlook with that email and password. Double-check both, or use an App Password if the account requires one.';
  }

  if (DUPLICATE_EMAIL_PATTERNS.some((pattern) => normalized.includes(pattern))) {
    return 'This email is already connected as a mailbox in your organization.';
  }

  if (CAMPAIGN_REFERENCE_PATTERNS.some((pattern) => normalized.includes(pattern))) {
    return 'This mailbox is assigned to one or more email campaigns. Remove it from those campaigns before deleting.';
  }

  if (normalized.includes('google sign-in expired')) {
    return 'Your Google sign-in expired. Please connect again.';
  }

  if (normalized.includes('google oauth is not configured')) {
    return 'Google sign-in isn’t set up on this server yet. Connect with the sender email and password instead.';
  }

  if (normalized.includes('microsoft oauth is not configured')) {
    return 'Microsoft sign-in isn’t set up on this server yet. Connect with the sender email and password instead.';
  }

  return rawMessage;
}
