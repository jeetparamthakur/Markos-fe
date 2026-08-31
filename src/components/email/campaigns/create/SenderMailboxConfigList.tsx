'use client';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Controller, useFormContext, type FieldArrayWithId } from 'react-hook-form';
import { buildMailboxQuotaLimitError } from '@/lib/email/campaigns/mailbox-capacity';
import type { SenderMailbox } from '@/lib/email/mailbox-types';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

import WizardFieldLabel from '@/components/email/campaigns/create/WizardFieldLabel';

interface MailboxQuotaFieldProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  onBlur: () => void;
  error?: boolean;
  helperText?: string;
}

function MailboxQuotaField({
  id,
  value,
  onChange,
  onBlur,
  error,
  helperText,
}: MailboxQuotaFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState('');

  return (
    <TextField
      id={id}
      fullWidth
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={isEditing ? draft : String(value)}
      onFocus={() => {
        setDraft(String(value));
        setIsEditing(true);
      }}
      onChange={(event) => {
        const raw = event.target.value;
        if (raw !== '' && !/^\d+$/.test(raw)) {
          return;
        }

        setDraft(raw);

        if (raw !== '') {
          onChange(Number.parseInt(raw, 10));
        }
      }}
      onBlur={() => {
        if (draft === '') {
          setDraft(String(value));
        } else {
          onChange(Number.parseInt(draft, 10));
        }

        setIsEditing(false);
        onBlur();
      }}
      error={error}
      helperText={helperText}
      className="rounded-xl"
    />
  );
}

interface SenderMailboxConfigListProps {
  fields: FieldArrayWithId<CampaignWizardFormValues, 'mailboxSenders', 'id'>[];
  mailboxesById: Map<string, SenderMailbox>;
}

export default function SenderMailboxConfigList({
  fields,
  mailboxesById,
}: SenderMailboxConfigListProps) {
  const { control } = useFormContext<CampaignWizardFormValues>();

  if (fields.length === 0) {
    return null;
  }

  return (
    <Stack spacing={2.5} className="pt-1">
      {fields.map((field, index) => {
        const mailbox = mailboxesById.get(field.mailboxId);
        const displayName = mailbox?.displayName ?? 'Mailbox';
        const dailyLimitLabel = mailbox
          ? `${mailbox.dailySendLimit.toLocaleString()}/day limit`
          : null;

        return (
          <Box
            key={field.id}
            className="rounded-2xl border border-surface-border p-4"
          >
            <Stack spacing={2.5}>
              <Stack
                direction="row"
                sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}
                spacing={2}
              >
                <Typography variant="subtitle2" className="min-w-0 truncate font-bold">
                  {displayName}
                </Typography>
                {dailyLimitLabel ? (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    className="shrink-0"
                  >
                    {dailyLimitLabel}
                  </Typography>
                ) : null}
              </Stack>

              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <WizardFieldLabel
                    required
                    htmlFor={`mailboxSenders.${index}.dailySendQuota`}
                  >
                    Emails per day
                  </WizardFieldLabel>
                  <Controller
                    name={`mailboxSenders.${index}.dailySendQuota`}
                    control={control}
                    rules={{
                      validate: (value) => {
                        if (!mailbox) {
                          return true;
                        }

                        const limitError = buildMailboxQuotaLimitError(
                          value,
                          mailbox.dailySendLimit,
                        );

                        return limitError ?? true;
                      },
                    }}
                    render={({ field: quotaField, fieldState }) => (
                      <MailboxQuotaField
                        id={`mailboxSenders.${index}.dailySendQuota`}
                        value={quotaField.value}
                        onChange={quotaField.onChange}
                        onBlur={quotaField.onBlur}
                        error={Boolean(fieldState.error)}
                        helperText={
                          fieldState.error?.message ??
                          (mailbox
                            ? `${mailbox.dailySendLimit.toLocaleString()}/day mailbox limit`
                            : undefined)
                        }
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <WizardFieldLabel
                    required
                    htmlFor={`mailboxSenders.${index}.senderName`}
                  >
                    Sender name
                  </WizardFieldLabel>
                  <Controller
                    name={`mailboxSenders.${index}.senderName`}
                    control={control}
                    render={({ field: senderField, fieldState }) => (
                      <TextField
                        {...senderField}
                        id={`mailboxSenders.${index}.senderName`}
                        fullWidth
                        autoComplete="off"
                        error={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                        className="rounded-xl"
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <WizardFieldLabel
                    required
                    htmlFor={`mailboxSenders.${index}.senderEmail`}
                  >
                    Sender email
                  </WizardFieldLabel>
                  <Controller
                    name={`mailboxSenders.${index}.senderEmail`}
                    control={control}
                    render={({ field: senderField, fieldState }) => (
                      <TextField
                        {...senderField}
                        id={`mailboxSenders.${index}.senderEmail`}
                        fullWidth
                        type="email"
                        autoComplete="off"
                        error={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                        className="rounded-xl"
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <WizardFieldLabel htmlFor={`mailboxSenders.${index}.signature`}>
                    Signature
                  </WizardFieldLabel>
                  <Controller
                    name={`mailboxSenders.${index}.signature`}
                    control={control}
                    render={({ field: senderField, fieldState }) => (
                      <TextField
                        {...senderField}
                        id={`mailboxSenders.${index}.signature`}
                        fullWidth
                        multiline
                        minRows={3}
                        placeholder={'Best regards,\nYour Name\nCompany'}
                        error={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                        className="rounded-xl"
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
}
