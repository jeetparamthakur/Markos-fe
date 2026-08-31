'use client';

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import PauseCircleOutlineOutlinedIcon from '@mui/icons-material/PauseCircleOutlineOutlined';
import StopCircleOutlinedIcon from '@mui/icons-material/StopCircleOutlined';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { EmailCampaignProgressDisposition } from '@/lib/email/campaigns/progress-types';

const DISPOSITION_ICONS: Record<string, typeof PauseCircleOutlineOutlinedIcon> = {
  paused: PauseCircleOutlineOutlinedIcon,
  stopped: StopCircleOutlinedIcon,
  unsubscribed: BlockOutlinedIcon,
  done: CheckCircleOutlinedIcon,
  eligible: AssignmentOutlinedIcon,
};

const DISPOSITION_COLORS: Record<string, string> = {
  paused: 'text-amber-500',
  stopped: 'text-red-500',
  unsubscribed: 'text-red-500',
  done: 'text-sky-500',
  eligible: 'text-emerald-500',
};

interface DispositionSummaryPanelProps {
  items: EmailCampaignProgressDisposition[];
}

export default function DispositionSummaryPanel({
  items,
}: DispositionSummaryPanelProps) {
  return (
    <Box className="dashboard-panel h-full rounded-2xl p-4 md:p-6">
      <Typography variant="h6" className="mb-4 font-bold">
        Campaign Status
      </Typography>

      <Stack spacing={1.5}>
        {items.map((item) => {
          const Icon = DISPOSITION_ICONS[item.disposition] ?? AssignmentOutlinedIcon;
          const colorClass =
            DISPOSITION_COLORS[item.disposition] ?? 'text-foreground';

          return (
            <Box
              key={item.disposition}
              className="flex items-center justify-between rounded-xl border border-surface-border px-3 py-3"
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Icon className={colorClass} sx={{ fontSize: 22 }} />
                <Box>
                  <Typography variant="body2" className="font-semibold">
                    {item.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.description}
                  </Typography>
                </Box>
              </Stack>
              <Typography
                variant="h6"
                className={`font-bold ${colorClass}`}
              >
                {item.count.toLocaleString()}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
