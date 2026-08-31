'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import { useNotify } from '@/hooks/useNotify';
import { getApiErrorMessage } from '@/lib/api';
import {
  BILLING_CYCLES,
  BILLING_CYCLE_LABELS,
  SUBSCRIPTION_STATUSES,
  SUBSCRIPTION_STATUS_LABELS,
  updateTenantSubscription,
  type BillingCycle,
  type SubscriptionStatus,
  type TenantSubscriptionResponse,
  type UpdateTenantSubscriptionInput,
} from '@/lib/api/platform-billing';

interface SubscriptionDraft {
  planName: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle | '';
  amount: string;
  currency: string;
  contractStart: string;
  contractEnd: string;
  notes: string;
}

function buildDraft(subscription: TenantSubscriptionResponse): SubscriptionDraft {
  return {
    planName: subscription.planName ?? '',
    status: subscription.status,
    billingCycle: subscription.billingCycle ?? '',
    amount:
      subscription.amountCents == null
        ? ''
        : String(subscription.amountCents / 100),
    currency: subscription.currency,
    contractStart: subscription.contractStart ?? '',
    contractEnd: subscription.contractEnd ?? '',
    notes: subscription.notes ?? '',
  };
}

function serializeDraft(draft: SubscriptionDraft): string {
  return JSON.stringify(draft);
}

function parseAmountToCents(value: string): number | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error('Amount must be a valid non-negative number');
  }

  return Math.round(parsed * 100);
}

interface PlatformTenantSubscriptionFormProps {
  tenantId: string;
  subscription: TenantSubscriptionResponse;
  onSaved: (subscription: TenantSubscriptionResponse) => void;
}

export default function PlatformTenantSubscriptionForm({
  tenantId,
  subscription,
  onSaved,
}: PlatformTenantSubscriptionFormProps) {
  const { notifySuccess, notifyError } = useNotify();
  const baseline = useMemo(() => buildDraft(subscription), [subscription]);
  const [draft, setDraft] = useState(baseline);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty = serializeDraft(draft) !== serializeDraft(baseline);

  function handleReset() {
    setDraft(baseline);
  }

  async function handleSave() {
    setIsSaving(true);

    try {
      const payload: UpdateTenantSubscriptionInput = {
        planName: draft.planName.trim() || null,
        status: draft.status,
        billingCycle: draft.billingCycle || null,
        amountCents: parseAmountToCents(draft.amount),
        currency: draft.currency.trim() || 'INR',
        contractStart: draft.contractStart || null,
        contractEnd: draft.contractEnd || null,
        notes: draft.notes.trim() || null,
      };

      const updated = await updateTenantSubscription(tenantId, payload);
      onSaved(updated);
      notifySuccess('Subscription details saved');
    } catch (error) {
      notifyError(
        getApiErrorMessage(error, 'Unable to save subscription details'),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Box className="relative pb-24">
      <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
        <CardContent className="px-6 py-5">
          <Stack spacing={3}>
            <Box>
              <Typography variant="h6" className="font-bold">
                Subscription details
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-1">
                Plan name, billing cycle, contract dates, and internal notes for
                this organization.
              </Typography>
            </Box>

            <Stack spacing={2.5}>
              <TextField
                label="Plan name"
                value={draft.planName}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    planName: event.target.value,
                  }))
                }
                placeholder="e.g. Enterprise, Starter"
                fullWidth
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  select
                  label="Status"
                  value={draft.status}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      status: event.target.value as SubscriptionStatus,
                    }))
                  }
                  fullWidth
                >
                  {SUBSCRIPTION_STATUSES.map((status) => (
                    <MenuItem key={status} value={status}>
                      {SUBSCRIPTION_STATUS_LABELS[status]}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Billing cycle"
                  value={draft.billingCycle}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      billingCycle: event.target.value as BillingCycle | '',
                    }))
                  }
                  fullWidth
                >
                  <MenuItem value="">Not set</MenuItem>
                  {BILLING_CYCLES.map((cycle) => (
                    <MenuItem key={cycle} value={cycle}>
                      {BILLING_CYCLE_LABELS[cycle]}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Amount"
                  value={draft.amount}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      amount: event.target.value,
                    }))
                  }
                  placeholder="0.00"
                  type="number"
                  slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
                  fullWidth
                />
                <TextField
                  label="Currency"
                  value={draft.currency}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      currency: event.target.value.toUpperCase(),
                    }))
                  }
                  slotProps={{ htmlInput: { maxLength: 8 } }}
                  fullWidth
                />
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Contract start"
                  type="date"
                  value={draft.contractStart}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      contractStart: event.target.value,
                    }))
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                  fullWidth
                />
                <TextField
                  label="Contract end"
                  type="date"
                  value={draft.contractEnd}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      contractEnd: event.target.value,
                    }))
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                  fullWidth
                />
              </Stack>

              <TextField
                label="Notes"
                value={draft.notes}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, notes: event.target.value }))
                }
                multiline
                minRows={3}
                placeholder="Internal billing notes, payment terms, or renewal reminders."
                fullWidth
              />
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Box
        className={`fixed inset-x-0 bottom-0 z-20 border-t border-border/70 bg-background/90 backdrop-blur-md transition-transform duration-200 ${
          isDirty ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <Box className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <Typography variant="body2" color="text.secondary">
            You have unsaved subscription changes.
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" disabled={isSaving} onClick={handleReset}>
              Reset
            </Button>
            <Button
              variant="contained"
              disabled={isSaving}
              onClick={() => void handleSave()}
            >
              {isSaving ? 'Saving…' : 'Save subscription'}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
