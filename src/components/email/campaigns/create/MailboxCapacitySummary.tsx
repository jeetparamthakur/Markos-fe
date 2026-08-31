'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useFormContext } from 'react-hook-form';
import { useMailboxes } from '@/hooks/useMailboxes';
import {
  buildDailyBatchCapacityHelperText,
  buildTotalQuotaBatchError,
  computeTotalAllocatedQuota,
  computeTotalDailyCapacity,
  resolveSelectedMailboxes,
} from '@/lib/email/campaigns/mailbox-capacity';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

export default function MailboxCapacitySummary() {
  const { watch } = useFormContext<CampaignWizardFormValues>();
  const dailyBatchSize = watch('dailyBatchSize');
  const mailboxSenders = watch('mailboxSenders');
  const { mailboxes } = useMailboxes();

  const selectedMailboxes = resolveSelectedMailboxes(
    mailboxSenders ?? [],
    mailboxes,
  );

  if (selectedMailboxes.length === 0) {
    return null;
  }

  const mailboxCapacity = computeTotalDailyCapacity(selectedMailboxes);
  const totalAllocated = computeTotalAllocatedQuota(mailboxSenders ?? []);
  const capacityWarning = buildDailyBatchCapacityHelperText(
    dailyBatchSize,
    mailboxCapacity,
  );
  const totalQuotaError = buildTotalQuotaBatchError(
    totalAllocated,
    dailyBatchSize,
  );
  const mailboxesById = new Map(
    selectedMailboxes.map((mailbox) => [mailbox.id, mailbox]),
  );

  return (
    <Box className="rounded-xl bg-primary-soft/30 px-4 py-3">
      <Stack spacing={1.5}>
        <Stack
          direction="row"
          sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}
        >
          <Typography variant="body2" color="text.secondary">
            Daily batch size
          </Typography>
          <Typography variant="body1" className="font-medium">
            {dailyBatchSize.toLocaleString()} emails/day
          </Typography>
        </Stack>

        <Stack spacing={0.75}>
          <Typography
            variant="caption"
            color="text.secondary"
            className="font-semibold uppercase tracking-wide"
          >
            Mailbox allocation
          </Typography>
          {(mailboxSenders ?? []).map((sender) => {
            const mailbox = mailboxesById.get(sender.mailboxId);

            return (
              <Stack
                key={sender.mailboxId}
                direction="row"
                sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}
              >
                <Typography variant="body2" className="min-w-0 truncate">
                  {mailbox?.displayName ?? sender.senderName}
                </Typography>
                <Typography variant="body2" className="ml-4 shrink-0 font-medium">
                  {sender.dailySendQuota.toLocaleString()} /{' '}
                  {mailbox?.dailySendLimit.toLocaleString() ?? '—'}/day
                </Typography>
              </Stack>
            );
          })}
          <Stack
            direction="row"
            sx={{
              alignItems: 'baseline',
              justifyContent: 'space-between',
              pt: 1,
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" className="font-medium">
              Total allocated
            </Typography>
            <Typography
              variant="body2"
              className={`font-bold ${totalQuotaError ? 'text-error' : ''}`}
            >
              {totalAllocated.toLocaleString()} / {dailyBatchSize.toLocaleString()}
            </Typography>
          </Stack>
          {selectedMailboxes.length > 1 ? (
            <Stack
              direction="row"
              sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}
            >
              <Typography variant="body2" color="text.secondary">
                Combined mailbox capacity
              </Typography>
              <Typography variant="body2" className="font-medium">
                {mailboxCapacity.toLocaleString()}/day
              </Typography>
            </Stack>
          ) : null}
        </Stack>

        {totalQuotaError ? (
          <Alert severity="error" className="rounded-xl">
            {totalQuotaError}
          </Alert>
        ) : null}

        {capacityWarning ? (
          <Alert severity="warning" className="rounded-xl">
            {capacityWarning}
          </Alert>
        ) : null}
      </Stack>
    </Box>
  );
}
