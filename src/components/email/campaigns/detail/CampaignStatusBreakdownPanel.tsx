'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { EmailCampaignProgressRecipientStatus } from '@/lib/email/campaigns/recipient-types';

const STATUS_BAR_COLORS: Record<string, string> = {
  pending: 'bg-text-secondary/40',
  sent: 'bg-sky-500',
  opened: 'bg-orange-500',
  clicked: 'bg-blue-600',
  bounced: 'bg-red-500',
  replied: 'bg-emerald-500',
};

interface CampaignStatusBreakdownPanelProps {
  items: EmailCampaignProgressRecipientStatus[];
  isLoading: boolean;
}

export default function CampaignStatusBreakdownPanel({
  items,
  isLoading,
}: CampaignStatusBreakdownPanelProps) {
  if (isLoading) {
    return (
      <Box className="dashboard-panel flex h-full min-h-[240px] items-center justify-center rounded-2xl p-6">
        <Typography variant="body2" color="text.secondary">
          Loading contact status…
        </Typography>
      </Box>
    );
  }

  const hasData = items.some((item) => item.count > 0);

  if (!hasData) {
    return (
      <Box className="dashboard-panel flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl p-6 text-center">
        <Typography variant="subtitle1" className="font-bold">
          Contact status breakdown
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mt-1 max-w-sm">
          Recipient-level status will appear here once sending begins.
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="dashboard-panel h-full rounded-2xl p-4 md:p-6">
      <Typography variant="h6" className="mb-4 font-bold">
        Contact status breakdown
      </Typography>

      <Stack spacing={2.5}>
        {items.map((item) => (
          <Box key={item.status}>
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}
            >
              <Typography variant="body2" className="font-medium">
                {item.label}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {item.count.toLocaleString()} ({item.percent}%)
              </Typography>
            </Stack>
            <Box className="h-2 overflow-hidden rounded-full bg-surface-border">
              <Box
                className={`h-full rounded-full ${STATUS_BAR_COLORS[item.status] ?? 'bg-text-secondary/40'}`}
                sx={{ width: `${item.percent}%` }}
              />
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
