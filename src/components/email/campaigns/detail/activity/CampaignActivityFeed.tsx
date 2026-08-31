'use client';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import { useCampaignEvents } from '@/hooks/useEmailCampaigns';
import {
  CAMPAIGN_EVENT_TYPE_OPTIONS,
  type EmailCampaignEventType,
} from '@/lib/email/campaigns/event-types';
import {
  formatCampaignEventDescription,
  formatCampaignEventTimestamp,
} from '@/lib/email/campaigns/event-utils';

interface CampaignActivityFeedProps {
  campaignId: string;
}

const EVENT_CHIP_COLORS: Record<
  EmailCampaignEventType,
  'default' | 'info' | 'warning' | 'primary' | 'error' | 'success'
> = {
  sent: 'info',
  open: 'warning',
  click: 'primary',
  bounce: 'error',
  send_failed: 'error',
  reply: 'success',
  unsubscribe: 'default',
};

export default function CampaignActivityFeed({
  campaignId,
}: CampaignActivityFeedProps) {
  const [search, setSearch] = useState('');
  const [eventType, setEventType] = useState<EmailCampaignEventType | ''>('');
  const [page, setPage] = useState(1);
  const limit = 50;

  const eventsQuery = useMemo(
    () => ({
      search,
      eventType: eventType || undefined,
      page,
      limit,
    }),
    [search, eventType, page],
  );

  const { data: eventsPage, isLoading } = useCampaignEvents(
    campaignId,
    eventsQuery,
  );

  const totalPages = eventsPage
    ? Math.max(1, Math.ceil(eventsPage.total / eventsPage.limit))
    : 1;

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ alignItems: { md: 'center' } }}
      >
        <TextField
          label="Search by email"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          size="small"
          className="min-w-[220px]"
        />
        <FormControl size="small" className="min-w-[180px]">
          <InputLabel id="campaign-event-type-filter">Event type</InputLabel>
          <Select
            labelId="campaign-event-type-filter"
            label="Event type"
            value={eventType}
            onChange={(event) => {
              setEventType(event.target.value as EmailCampaignEventType | '');
              setPage(1);
            }}
          >
            {CAMPAIGN_EVENT_TYPE_OPTIONS.map((option) => (
              <MenuItem key={option.label} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {isLoading ? (
        <Typography variant="body2" color="text.secondary">
          Loading activity…
        </Typography>
      ) : null}

      {!isLoading && (eventsPage?.items.length ?? 0) === 0 ? (
        <Box className="dashboard-panel rounded-2xl p-6">
          <Typography variant="body2" color="text.secondary">
            No activity recorded yet. Events appear here when emails are sent,
            opened, clicked, bounced, replied to, or unsubscribed.
          </Typography>
        </Box>
      ) : null}

      <Stack spacing={1.5}>
        {eventsPage?.items.map((event) => (
          <Box
            key={event.id}
            className="dashboard-panel flex items-start justify-between gap-3 rounded-2xl px-4 py-3"
          >
            <Box className="min-w-0 flex-1">
              <Typography variant="body2" className="break-words">
                {formatCampaignEventDescription(event)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatCampaignEventTimestamp(event.occurredAt)}
              </Typography>
            </Box>
            <Chip
              label={event.eventType.replace('_', ' ')}
              color={EVENT_CHIP_COLORS[event.eventType]}
              size="small"
              className="shrink-0 capitalize"
            />
          </Box>
        ))}
      </Stack>

      {eventsPage && eventsPage.total > limit ? (
        <Box className="flex justify-center">
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_event, value) => setPage(value)}
            color="primary"
          />
        </Box>
      ) : null}
    </Stack>
  );
}
