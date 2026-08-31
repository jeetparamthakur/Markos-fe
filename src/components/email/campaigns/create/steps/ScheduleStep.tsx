'use client';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, useFormContext } from 'react-hook-form';
import ActiveWeekdaysPicker from '@/components/email/campaigns/create/ActiveWeekdaysPicker';
import SendingWindowTimeline from '@/components/email/campaigns/create/SendingWindowTimeline';
import TimezoneSelectField from '@/components/email/campaigns/create/TimezoneSelectField';
import WizardFieldLabel from '@/components/email/campaigns/create/WizardFieldLabel';
import WizardFormSection from '@/components/email/campaigns/create/WizardFormSection';
import WizardStepIntro from '@/components/email/campaigns/create/WizardStepIntro';
import { useContactLists } from '@/hooks/useContactLists';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useMailboxes } from '@/hooks/useMailboxes';
import { useManualLists } from '@/hooks/useManualLists';
import {
  buildDailyBatchCapacityHelperText,
  computeTotalDailyCapacity,
  resolveSelectedMailboxes,
} from '@/lib/email/campaigns/mailbox-capacity';
import {
  buildSendingWindowOptions,
  computeEstimatedEndDateLabel,
  getTodayDateInputValue,
} from '@/lib/email/campaigns/schedule-utils';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

const WINDOW_OPTIONS = buildSendingWindowOptions();

export default function ScheduleStep() {
  const { control, watch } = useFormContext<CampaignWizardFormValues>();
  const launchDate = watch('launchDate');
  const dailyBatchSize = watch('dailyBatchSize');
  const audienceListType = watch('audienceListType');
  const audienceListId = watch('audienceListId');
  const mailboxSenders = watch('mailboxSenders');
  const sendingWindowStartMinutes = watch('sendingWindowStartMinutes');
  const sendingWindowEndMinutes = watch('sendingWindowEndMinutes');
  const timezone = watch('timezone');
  const activeWeekdays = watch('activeWeekdays');

  const { lists: contactLists } = useContactLists();
  const { lists: manualLists } = useManualLists();
  const { mailboxes } = useMailboxes();
  const canViewManualLists = useHasPermission('manual-lists:read');

  const selectedMailboxes = resolveSelectedMailboxes(
    mailboxSenders ?? [],
    mailboxes,
  );
  const mailboxCapacity = computeTotalDailyCapacity(selectedMailboxes);
  const dailyBatchCapacityHelperText =
    selectedMailboxes.length === 0
      ? 'Daily capacity depends on mailboxes selected in the next step.'
      : buildDailyBatchCapacityHelperText(dailyBatchSize, mailboxCapacity);

  const audienceCount =
    audienceListType === 'contact'
      ? (contactLists.find((list) => list.id === audienceListId)?.contactCount ??
        0)
      : canViewManualLists
        ? (manualLists.find((list) => list.id === audienceListId)?.rowCount ?? 0)
        : 0;

  const estimatedEndDate = computeEstimatedEndDateLabel(
    launchDate,
    audienceCount,
    dailyBatchSize,
    sendingWindowEndMinutes,
    timezone,
    activeWeekdays,
  );

  return (
    <Stack spacing={4}>
      <WizardStepIntro
        title="Schedule"
        description="Set your launch date, daily batch size, and sending window."
      />

      <WizardFormSection title="Send schedule">
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 4 }}>
            <WizardFieldLabel required htmlFor="launchDate">
              Launch date
            </WizardFieldLabel>
            <Controller
              name="launchDate"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  id="launchDate"
                  type="date"
                  fullWidth
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    htmlInput: {
                      min: getTodayDateInputValue(timezone),
                    },
                  }}
                  className="rounded-xl"
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <WizardFieldLabel htmlFor="dailyBatchSize">
              Daily batch size
            </WizardFieldLabel>
            <Controller
              name="dailyBatchSize"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  id="dailyBatchSize"
                  type="number"
                  fullWidth
                  onChange={(event) =>
                    field.onChange(Number(event.target.value))
                  }
                  error={Boolean(fieldState.error)}
                  helperText={
                    fieldState.error?.message ?? dailyBatchCapacityHelperText
                  }
                  className="rounded-xl"
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <WizardFieldLabel>Estimated completion</WizardFieldLabel>
            <Box className="rounded-xl bg-primary-soft/30 px-4 py-3">
              <Typography variant="body1" className="font-medium">
                {estimatedEndDate}
              </Typography>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TimezoneSelectField />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <ActiveWeekdaysPicker />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <WizardFieldLabel>Sending window (per day)</WizardFieldLabel>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name="sendingWindowStartMinutes"
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label="Start time"
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                      className="rounded-xl"
                    >
                      {WINDOW_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name="sendingWindowEndMinutes"
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label="End time"
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                      className="rounded-xl"
                    >
                      {WINDOW_OPTIONS.filter(
                        (option) => option.value > sendingWindowStartMinutes,
                      ).map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
            </Grid>

            <Box className="mt-4">
              <SendingWindowTimeline
                startMinutes={sendingWindowStartMinutes}
                endMinutes={sendingWindowEndMinutes}
              />
            </Box>
          </Grid>
        </Grid>
      </WizardFormSection>
    </Stack>
  );
}
