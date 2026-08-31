import { z } from 'zod';

const mailboxProviderSchema = z.enum(['gmail', 'brevo', 'outlook', 'smtp']);

const mailboxBaseSchema = z.object({
  provider: mailboxProviderSchema,
  email: z.string().trim().email('Enter a valid email address'),
  displayName: z.string().trim().min(1, 'Display name is required'),
  fromName: z.string().trim().min(1, 'From name is required'),
  dailySendLimit: z
    .string()
    .trim()
    .min(1, 'Daily send limit is required')
    .refine(
      (value) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) && parsed >= 1 && parsed <= 10000;
      },
      { message: 'Daily send limit must be between 1 and 10,000' },
    ),
  warmupEnabled: z.boolean(),
  deliverabilityEnabled: z.boolean(),
  usesTwoFactor: z.boolean(),
  apiKey: z.string().optional(),
  appPassword: z.string().optional(),
  oauthToken: z.string().optional(),
  smtpHost: z.string().optional(),
  smtpPort: z.string().optional(),
  smtpUser: z.string().optional(),
  smtpPassword: z.string().optional(),
  smtpSecure: z.boolean().optional(),
});

function addProviderCredentialIssues(
  data: z.infer<typeof mailboxBaseSchema>,
  ctx: z.RefinementCtx,
  requireCredentials: boolean,
  options?: { requireSmtpPassword?: boolean },
) {
  if (data.provider === 'brevo' && requireCredentials && !data.apiKey?.trim()) {
    ctx.addIssue({
      code: 'custom',
      message: 'Brevo API key is required',
      path: ['apiKey'],
    });
  }

  if (
    (data.provider === 'gmail' || data.provider === 'outlook') &&
    requireCredentials &&
    !data.oauthToken?.trim() &&
    !data.appPassword?.trim()
  ) {
    ctx.addIssue({
      code: 'custom',
      message: data.usesTwoFactor ? 'App password is required' : 'Password is required',
      path: ['appPassword'],
    });
    return;
  }

  if (
    (data.provider === 'gmail' || data.provider === 'outlook') &&
    requireCredentials &&
    data.usesTwoFactor &&
    data.appPassword?.trim()
  ) {
    const normalized = data.appPassword.replace(/[\s-]/g, '');
    if (normalized.length !== 16) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter all 16 characters of your app password',
        path: ['appPassword'],
      });
    }
  }

  if (data.provider === 'smtp' && requireCredentials) {
    if (!data.smtpHost?.trim()) {
      ctx.addIssue({
        code: 'custom',
        message: 'SMTP host is required',
        path: ['smtpHost'],
      });
    }

    const port = Number(data.smtpPort);
    if (!data.smtpPort?.trim() || !Number.isFinite(port) || port < 1 || port > 65535) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter a valid SMTP port (1–65535)',
        path: ['smtpPort'],
      });
    }

    if (!data.smtpUser?.trim()) {
      ctx.addIssue({
        code: 'custom',
        message: 'SMTP username is required',
        path: ['smtpUser'],
      });
    }

    if (!data.smtpPassword?.trim() && options?.requireSmtpPassword !== false) {
      ctx.addIssue({
        code: 'custom',
        message: 'SMTP password is required',
        path: ['smtpPassword'],
      });
    }
  }
}

export const mailboxCreateFormSchema = mailboxBaseSchema.superRefine((data, ctx) => {
  addProviderCredentialIssues(data, ctx, true);
});

export interface MailboxEditSchemaContext {
  smtpHost?: string;
  smtpPort?: string;
  smtpUser?: string;
  smtpSecure?: boolean;
}

function hasSmtpCredentialChanges(
  data: z.infer<typeof mailboxBaseSchema>,
  original?: MailboxEditSchemaContext,
): boolean {
  if (Boolean(data.smtpPassword?.trim())) {
    return true;
  }

  if (!original) {
    return false;
  }

  const hostChanged = (data.smtpHost?.trim() ?? '') !== (original.smtpHost?.trim() ?? '');
  const portChanged = (data.smtpPort?.trim() ?? '') !== (original.smtpPort?.trim() ?? '');
  const userChanged = (data.smtpUser?.trim() ?? '') !== (original.smtpUser?.trim() ?? '');
  const secureChanged = Boolean(data.smtpSecure) !== Boolean(original.smtpSecure);

  return hostChanged || portChanged || userChanged || secureChanged;
}

function hasProviderCredentialChanges(
  data: z.infer<typeof mailboxBaseSchema>,
  original?: MailboxEditSchemaContext,
): boolean {
  switch (data.provider) {
    case 'gmail':
    case 'outlook':
      return Boolean(data.appPassword?.trim()) || Boolean(data.oauthToken?.trim());
    case 'brevo':
      return Boolean(data.apiKey?.trim());
    case 'smtp':
      return hasSmtpCredentialChanges(data, original);
    default:
      return false;
  }
}

export function createMailboxEditFormSchema(original?: MailboxEditSchemaContext) {
  return mailboxBaseSchema.superRefine((data, ctx) => {
    if (!hasProviderCredentialChanges(data, original)) {
      return;
    }

    const requireSmtpPassword =
      data.provider !== 'smtp' ||
      Boolean(data.smtpPassword?.trim());

    addProviderCredentialIssues(data, ctx, true, {
      requireSmtpPassword,
    });
  });
}

export const mailboxEditFormSchema = createMailboxEditFormSchema();

export type MailboxFormValues = z.infer<typeof mailboxBaseSchema>;

export const mailboxFormSchema = mailboxCreateFormSchema;
