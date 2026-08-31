export type MailboxProvider = 'gmail' | 'brevo' | 'outlook' | 'smtp';

export type MailboxStatus = 'active' | 'inactive';

export type MailboxSyncStatus = 'connected' | 'error' | 'pending';

export interface MailboxConfig {
  syncStatus: MailboxSyncStatus;
  lastSyncedAt: string | null;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpSecure?: boolean;
  apiKeyMasked?: string;
  providerLabel?: string;
  authMethod?: 'smtp' | 'oauth';
}

export interface SenderMailbox {
  id: string;
  displayName: string;
  email: string;
  provider: MailboxProvider;
  status: MailboxStatus;
  fromName: string;
  dailySendLimit: number;
  dailySendsUsed: number;
  warmupEnabled: boolean;
  deliverabilityEnabled: boolean;
  config: MailboxConfig;
}

export interface CreateMailboxInput {
  displayName: string;
  email: string;
  provider: MailboxProvider;
  fromName: string;
  dailySendLimit: number;
  warmupEnabled: boolean;
  deliverabilityEnabled: boolean;
  apiKey?: string;
  appPassword?: string;
  password?: string;
  oauthToken?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpSecure?: boolean;
}

export type UpdateMailboxInput = Partial<CreateMailboxInput>;

export interface OAuthPrefill {
  provider: 'gmail' | 'outlook';
  email: string;
  oauthToken: string;
}
