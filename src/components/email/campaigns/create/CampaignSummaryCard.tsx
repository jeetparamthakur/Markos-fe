'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useContactLists } from '@/hooks/useContactLists';
import { useCampaignCustomFields } from '@/hooks/useCampaignCustomFields';
import { useEmailConfigOptions } from '@/hooks/useEmailConfigOptions';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useManualLists } from '@/hooks/useManualLists';
import {
  formatActiveWeekdays,
  formatMinutesAsTime,
  formatSendingWindowDuration,
  formatTimezoneLabel,
} from '@/lib/email/campaigns/schedule-utils';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

interface SummaryRowProps {
  label: string;
  value: string;
}

function SummaryRow({ label, value }: SummaryRowProps) {
  return (
    <Box className="flex items-start justify-between gap-4 py-2">
      <Typography variant="body2" color="text.secondary" className="shrink-0">
        {label}
      </Typography>
      <Typography variant="body2" className="text-right font-medium">
        {value}
      </Typography>
    </Box>
  );
}

interface SummaryGroupProps {
  title: string;
  children: React.ReactNode;
}

function SummaryGroup({ title, children }: SummaryGroupProps) {
  return (
    <Stack spacing={0.5}>
      <Typography
        variant="caption"
        color="text.secondary"
        className="font-semibold uppercase tracking-wide"
      >
        {title}
      </Typography>
      <Stack divider={<Box className="border-t border-surface-border" />}>
        {children}
      </Stack>
    </Stack>
  );
}

export default function CampaignSummaryCard() {
  const { watch } = useFormContext<CampaignWizardFormValues>();
  const values = watch();
  const { lists: contactLists } = useContactLists();
  const { lists: manualLists } = useManualLists();
  const canViewManualLists = useHasPermission('manual-lists:read');
  const { options: typeOptions } = useEmailConfigOptions('campaign-type');
  const { options: brandOptions } = useEmailConfigOptions('brand');
  const { options: regionOptions } = useEmailConfigOptions('region');
  const { definitions: customFieldDefinitions } = useCampaignCustomFields();

  const audienceSummary = useMemo(() => {
    if (!values.audienceListId) {
      return '—';
    }

    if (values.audienceListType === 'contact') {
      const list = contactLists.find((item) => item.id === values.audienceListId);
      if (!list) {
        return '—';
      }

      return `${list.name} (${list.contactCount.toLocaleString()} contacts)`;
    }

    if (!canViewManualLists) {
      return '—';
    }

    const list = manualLists.find((item) => item.id === values.audienceListId);
    if (!list) {
      return '—';
    }

    return `${list.name} (${list.rowCount.toLocaleString()} rows)`;
  }, [
    canViewManualLists,
    contactLists,
    manualLists,
    values.audienceListId,
    values.audienceListType,
  ]);

  const typeLabel = values.type
    ? (typeOptions.find((option) => option.id === values.type)?.label ?? 'Not set')
    : 'Not set';
  const brandLabel = values.brand
    ? (brandOptions.find((option) => option.id === values.brand)?.label ?? 'Not set')
    : 'Not set';
  const regionLabel = values.region
    ? (regionOptions.find((option) => option.id === values.region)?.label ??
      'Not set')
    : 'Not set';
  const customFieldRows = customFieldDefinitions
    .map((definition) => {
      const rawValue = values.customFieldValues?.[definition.id]?.trim();
      if (!rawValue) {
        return null;
      }

      const displayValue =
        definition.type === 'select'
          ? (definition.options.find((option) => option.id === rawValue)?.label ??
            rawValue)
          : rawValue;

      return {
        label: definition.label,
        value: displayValue,
      };
    })
    .filter((row): row is { label: string; value: string } => row !== null);
  const senderSummary =
    values.mailboxSenders.length > 0
      ? values.mailboxSenders
          .map(
            (sender) =>
              `${sender.senderName} (${sender.dailySendQuota.toLocaleString()}/day)`,
          )
          .join(', ')
      : '—';
  const sequenceSummary = `${values.followUps.length + 1} emails (${values.followUps.length} follow-ups)`;
  const launchSummary = values.launchDate
    ? new Date(`${values.launchDate}T00:00:00`).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';

  return (
    <Stack spacing={3}>
      <SummaryGroup title="Campaign">
        <SummaryRow label="Name" value={values.name || '—'} />
        <SummaryRow label="Brand" value={brandLabel} />
        <SummaryRow label="Type" value={typeLabel} />
        <SummaryRow label="Region" value={regionLabel} />
        {customFieldRows.map((row) => (
          <SummaryRow key={row.label} label={row.label} value={row.value} />
        ))}
        <SummaryRow label="Sender" value={senderSummary} />
      </SummaryGroup>

      <SummaryGroup title="Audience">
        <SummaryRow label="List" value={audienceSummary} />
      </SummaryGroup>

      <SummaryGroup title="Sequence">
        <SummaryRow label="Emails" value={sequenceSummary} />
      </SummaryGroup>

      <SummaryGroup title="Schedule">
        <SummaryRow
          label="Daily limit"
          value={`${values.dailyBatchSize.toLocaleString()} emails/day`}
        />
        <SummaryRow label="Launch" value={launchSummary} />
        <SummaryRow
          label="Timezone"
          value={values.timezone ? formatTimezoneLabel(values.timezone) : '—'}
        />
        <SummaryRow
          label="Active days"
          value={formatActiveWeekdays(values.activeWeekdays)}
        />
        <SummaryRow
          label="Sending window"
          value={formatSendingWindowDuration(
            values.sendingWindowStartMinutes,
            values.sendingWindowEndMinutes,
          )}
        />
        <SummaryRow
          label="First send"
          value={formatMinutesAsTime(values.sendingWindowStartMinutes)}
        />
      </SummaryGroup>
    </Stack>
  );
}
