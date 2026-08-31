'use client';

import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import SenderMailboxConfigList from '@/components/email/campaigns/create/SenderMailboxConfigList';
import WizardFieldLabel from '@/components/email/campaigns/create/WizardFieldLabel';
import AddMailboxDialog from '@/components/email/mailboxes/AddMailboxDialog';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useMailboxCampaignLocks } from '@/hooks/useMailboxCampaignLocks';
import { useMailboxes } from '@/hooks/useMailboxes';
import { useNotify } from '@/hooks/useNotify';
import { useOrgPath } from '@/hooks/useOrgPath';
import { getApiErrorMessage } from '@/lib/api/client';
import {
  buildAutoSplitCapacityNote,
  computeTotalAllocatedQuota,
  findMailboxQuotaLimitViolations,
  getDefaultMailboxSendQuota,
  splitDailyBatchByMailboxLimits,
} from '@/lib/email/campaigns/mailbox-capacity';
import type {
  CreateMailboxInput,
  MailboxProvider,
  SenderMailbox,
} from '@/lib/email/mailbox-types';
import { getMailboxErrorMessage } from '@/lib/email/mailbox-error-messages';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

const providerLabels: Record<MailboxProvider, string> = {
  gmail: 'Gmail',
  brevo: 'Brevo',
  outlook: 'Outlook',
  smtp: 'SMTP',
};

function SelectableMailboxCard({
  mailbox,
  selected,
  locked,
  onToggle,
}: {
  mailbox: SenderMailbox;
  selected: boolean;
  locked?: boolean;
  onToggle: () => void;
}) {
  const providerLabel = providerLabels[mailbox.provider];

  return (
    <Box
      role="checkbox"
      aria-checked={selected}
      aria-disabled={locked ?? false}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onToggle();
        }
      }}
      className={`flex h-full items-start cursor-pointer rounded-2xl border p-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 ${
        selected
          ? 'border-primary/40 bg-primary-soft'
          : locked
            ? 'border-surface-border bg-surface-muted/40 opacity-75'
            : 'border-surface-border hover:border-primary/25 hover:bg-primary/5'
      }`}
    >
      <Stack spacing={0.5} className="min-w-0 flex-1">
        <Typography variant="subtitle2" className="truncate font-bold">
          {mailbox.displayName}
        </Typography>
        <Typography variant="body2" color="text.secondary" className="truncate">
          {mailbox.email}
        </Typography>
        <Typography variant="caption" color="text.secondary" className="pt-1">
          {providerLabel} · {mailbox.dailySendLimit}/day
          {locked ? ' · In use' : ''}
        </Typography>
      </Stack>

      {selected ? (
        <CheckCircleIcon
          className="ml-3 shrink-0 text-primary"
          sx={{ fontSize: 20 }}
          aria-hidden
        />
      ) : (
        <RadioButtonUncheckedIcon
          className="ml-3 shrink-0 text-secondary/40"
          sx={{ fontSize: 20 }}
          aria-hidden
        />
      )}
    </Box>
  );
}

export default function MailboxMultiPicker() {
  const { control, formState, watch, setValue, setError, clearErrors, trigger } =
    useFormContext<CampaignWizardFormValues>();
  const campaignId = watch('campaignId');
  const dailyBatchSize = watch('dailyBatchSize');
  const toOrgPath = useOrgPath();
  const canCreateMailbox = useHasPermission('mailboxes:create');
  const { notify, notifyError, notifySuccess } = useNotify();
  const { getLockReason, isMailboxLocked } = useMailboxCampaignLocks(campaignId);
  const { mailboxes, isLoading, isSaving, error, createMailbox } = useMailboxes();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'mailboxSenders',
  });
  const [addOpen, setAddOpen] = useState(false);

  const activeMailboxes = mailboxes.filter((mailbox) => mailbox.status === 'active');
  const mailboxesById = useMemo(
    () => new Map(activeMailboxes.map((mailbox) => [mailbox.id, mailbox])),
    [activeMailboxes],
  );
  const selectedMailboxIds = new Set(fields.map((field) => field.mailboxId));
  const mailboxSendersError = formState.errors.mailboxSenders;

  function selectMailbox(mailbox: SenderMailbox) {
    if (selectedMailboxIds.has(mailbox.id)) {
      return;
    }

    const lockReason = getLockReason(mailbox.id, mailbox.email);
    if (lockReason) {
      notifyError(lockReason);
      return;
    }

    append({
      mailboxId: mailbox.id,
      senderName: mailbox.fromName,
      senderEmail: mailbox.email,
      signature: '',
      dailySendQuota: getDefaultMailboxSendQuota(
        dailyBatchSize,
        mailbox.dailySendLimit,
      ),
    });
  }

  function handleAutoSplit() {
    const mailboxLimits = fields.map((field) => {
      const mailbox = mailboxesById.get(field.mailboxId);
      return mailbox?.dailySendLimit ?? 0;
    });

    const quotas = splitDailyBatchByMailboxLimits(
      dailyBatchSize,
      mailboxLimits,
    );

    fields.forEach((_field, index) => {
      clearErrors(`mailboxSenders.${index}.dailySendQuota`);
      setValue(`mailboxSenders.${index}.dailySendQuota`, quotas[index], {
        shouldDirty: true,
        shouldValidate: true,
      });
    });

    const senders = fields.map((field, index) => ({
      mailboxId: field.mailboxId,
      dailySendQuota: quotas[index],
    }));
    const violations = findMailboxQuotaLimitViolations(senders, mailboxesById);

    violations.forEach(({ index, message }) => {
      setError(`mailboxSenders.${index}.dailySendQuota`, {
        type: 'manual',
        message,
      });
    });

    const quotaFieldPaths = fields.map(
      (_, index) => `mailboxSenders.${index}.dailySendQuota` as const,
    );

    void trigger([...quotaFieldPaths, 'mailboxSenders']);

    const allocatedTotal = computeTotalAllocatedQuota(
      quotas.map((dailySendQuota) => ({ dailySendQuota })),
    );
    const capacityNote = buildAutoSplitCapacityNote(
      allocatedTotal,
      dailyBatchSize,
    );

    if (capacityNote) {
      notify(capacityNote, { variant: 'warning' });
    }
  }

  function toggleMailbox(mailbox: SenderMailbox) {
    const existingIndex = fields.findIndex(
      (field) => field.mailboxId === mailbox.id,
    );

    if (existingIndex >= 0) {
      remove(existingIndex);
      return;
    }

    selectMailbox(mailbox);
  }

  async function handleCreate(input: CreateMailboxInput) {
    try {
      const created = await createMailbox(input);
      selectMailbox(created);
      notifySuccess('Mailbox added and selected.');
    } catch (err) {
      notifyError(
        getMailboxErrorMessage(
          getApiErrorMessage(err, 'Failed to create mailbox'),
          'Failed to create mailbox',
        ),
      );
      throw err;
    }
  }

  return (
    <Stack spacing={1.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Box>
          <Typography variant="subtitle1" className="font-bold">
            Sender
          </Typography>
          <WizardFieldLabel required>Select mailbox</WizardFieldLabel>
        </Box>

        {canCreateMailbox ? (
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => setAddOpen(true)}
            className="w-fit rounded-xl normal-case self-start sm:self-auto"
          >
            Add mailbox
          </Button>
        ) : null}
      </Stack>

      {error ? (
        <Alert severity="error" className="rounded-2xl">
          {error}
        </Alert>
      ) : null}

      {isLoading ? (
        <Grid container spacing={2}>
          {[0, 1].map((key) => (
            <Grid key={key} size={{ xs: 12, sm: 6 }}>
              <Skeleton variant="rounded" height={108} className="rounded-2xl" />
            </Grid>
          ))}
        </Grid>
      ) : activeMailboxes.length === 0 ? (
        <Alert
          severity="warning"
          className="rounded-2xl"
          action={
            canCreateMailbox ? (
              <Button
                size="small"
                onClick={() => setAddOpen(true)}
                className="rounded-xl"
              >
                Add mailbox
              </Button>
            ) : (
              <Button
                component={Link}
                href={toOrgPath('/email/mailboxes')}
                size="small"
                className="rounded-xl"
              >
                Manage mailboxes
              </Button>
            )
          }
        >
          No active mailboxes found. Connect a mailbox before creating a campaign.
        </Alert>
      ) : (
        <Stack spacing={1.5}>
          <Grid container spacing={2}>
            {activeMailboxes.map((mailbox) => (
              <Grid key={mailbox.id} size={{ xs: 12, sm: 6 }}>
                <SelectableMailboxCard
                  mailbox={mailbox}
                  selected={selectedMailboxIds.has(mailbox.id)}
                  locked={
                    !selectedMailboxIds.has(mailbox.id) &&
                    isMailboxLocked(mailbox.id)
                  }
                  onToggle={() => toggleMailbox(mailbox)}
                />
              </Grid>
            ))}
          </Grid>

          {mailboxSendersError &&
          typeof mailboxSendersError.message === 'string' ? (
            <Typography variant="caption" color="error" role="alert">
              {mailboxSendersError.message}
            </Typography>
          ) : null}

          {fields.length >= 2 ? (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Typography variant="body2" color="text.secondary">
                Split your {dailyBatchSize.toLocaleString()}/day batch across mailboxes,
                or set counts manually.
              </Typography>
              <Button
                variant="outlined"
                onClick={handleAutoSplit}
                className="w-fit shrink-0 rounded-xl normal-case"
              >
                Auto-split batch
              </Button>
            </Stack>
          ) : null}

          <SenderMailboxConfigList
            fields={fields}
            mailboxesById={mailboxesById}
          />
        </Stack>
      )}

      {canCreateMailbox ? (
        <AddMailboxDialog
          open={addOpen}
          isSaving={isSaving}
          onClose={() => setAddOpen(false)}
          onCreate={handleCreate}
        />
      ) : null}
    </Stack>
  );
}
