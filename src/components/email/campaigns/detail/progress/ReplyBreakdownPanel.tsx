'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { EmailCampaignProgressReplyBreakdown } from '@/lib/email/campaigns/progress-types';
import { getReplyCategoryTextClass } from '@/lib/email/campaigns/reply-category-utils';

interface ReplyBreakdownPanelProps {
  items: EmailCampaignProgressReplyBreakdown[];
}

export default function ReplyBreakdownPanel({ items }: ReplyBreakdownPanelProps) {
  return (
    <Box className="dashboard-panel h-full rounded-2xl p-4 md:p-6">
      <Typography variant="h6" className="mb-4 font-bold">
        Reply Breakdown
      </Typography>

      <Stack divider={<Box className="border-t border-surface-border" />}>
        {items.map((item) => (
          <Stack
            key={item.category}
            direction="row"
            spacing={2}
            sx={{ alignItems: 'center', justifyContent: 'space-between', py: 1.5 }}
          >
            <Typography
              variant="body2"
              className={`font-medium ${
                item.category === 'no_reply_yet'
                  ? 'text-text-secondary'
                  : getReplyCategoryTextClass(item.category)
              }`}
            >
              {item.label}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.count.toLocaleString()} ({item.percent}%)
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
