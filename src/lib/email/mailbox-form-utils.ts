import { normalizeAppPassword, normalizeMailboxPassword } from '@/lib/email/mailbox-password';
import type { SenderMailbox, UpdateMailboxInput } from '@/lib/email/mailbox-types';
import type { MailboxEditSchemaContext, MailboxFormValues } from '@/lib/schemas/mailbox';

export function toMailboxFormValues(mailbox: SenderMailbox): MailboxFormValues {
  return {
    provider: mailbox.provider,
    email: mailbox.email,
    displayName: mailbox.displayName,
    fromName: mailbox.fromName,
    dailySendLimit: String(mailbox.dailySendLimit),
    warmupEnabled: mailbox.warmupEnabled,
    deliverabilityEnabled: mailbox.deliverabilityEnabled,
    usesTwoFactor: false,
    apiKey: '',
    appPassword: '',
    oauthToken: '',
    smtpHost: mailbox.config.smtpHost ?? '',
    smtpPort: mailbox.config.smtpPort ? String(mailbox.config.smtpPort) : '587',
    smtpUser: mailbox.config.smtpUser ?? '',
    smtpPassword: '',
    smtpSecure: mailbox.config.smtpSecure ?? false,
  };
}

export function toMailboxEditSchemaContext(
  mailbox: SenderMailbox,
): MailboxEditSchemaContext {
  return {
    smtpHost: mailbox.config.smtpHost ?? '',
    smtpPort: mailbox.config.smtpPort ? String(mailbox.config.smtpPort) : '587',
    smtpUser: mailbox.config.smtpUser ?? '',
    smtpSecure: mailbox.config.smtpSecure ?? false,
  };
}

export function toUpdateMailboxInput(
  values: MailboxFormValues,
  original?: SenderMailbox,
): UpdateMailboxInput {
  const input: UpdateMailboxInput = {
    displayName: values.displayName.trim(),
    fromName: values.fromName.trim(),
    dailySendLimit: Number(values.dailySendLimit),
    warmupEnabled: values.warmupEnabled,
    deliverabilityEnabled: values.deliverabilityEnabled,
  };

  const trimmedEmail = values.email.trim();
  if (!original || trimmedEmail.toLowerCase() !== original.email.toLowerCase()) {
    input.email = trimmedEmail;
  }

  if (values.provider === 'brevo' && values.apiKey?.trim()) {
    input.apiKey = values.apiKey.trim();
  }

  if (
    (values.provider === 'gmail' || values.provider === 'outlook') &&
    values.oauthToken?.trim()
  ) {
    input.oauthToken = values.oauthToken.trim();
  } else if (
    (values.provider === 'gmail' || values.provider === 'outlook') &&
    values.appPassword?.trim()
  ) {
    input.appPassword = values.usesTwoFactor
      ? normalizeAppPassword(values.appPassword)
      : normalizeMailboxPassword(values.appPassword);
  }

  if (values.provider === 'smtp') {
    if (values.smtpHost?.trim()) {
      input.smtpHost = values.smtpHost.trim();
    }
    if (values.smtpPort?.trim()) {
      input.smtpPort = Number(values.smtpPort);
    }
    if (values.smtpUser?.trim()) {
      input.smtpUser = values.smtpUser.trim();
    }
    if (values.smtpPassword?.trim()) {
      input.smtpPassword = values.smtpPassword.trim();
    }
    if (values.smtpSecure !== undefined) {
      input.smtpSecure = values.smtpSecure;
    }
  }

  return input;
}
