'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  FOLLOW_UP_RANGE_LABELS,
  FOLLOW_UP_RANGES,
  type FollowUpRange,
} from '@/lib/crm/followups/types';
import { formatFollowUpCount } from '@/lib/crm/followups/date-utils';

interface FollowupsToolbarProps {
  activeRange: FollowUpRange;
  total: number;
  onRangeChange: (range: FollowUpRange) => void;
}

export default function FollowupsToolbar({
  activeRange,
  total,
  onRangeChange,
}: FollowupsToolbarProps) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
      }}
      className="mb-4"
    >
      <Stack direction="row" spacing={1} className="flex-wrap gap-y-2">
        {FOLLOW_UP_RANGES.map((range) => {
          const isActive = range === activeRange;

          return (
            <Button
              key={range}
              size="small"
              variant={isActive ? 'contained' : 'outlined'}
              onClick={() => onRangeChange(range)}
              className="rounded-full px-4 normal-case"
              sx={
                isActive
                  ? {
                      bgcolor: '#3b82f6',
                      '&:hover': { bgcolor: '#2563eb' },
                    }
                  : {
                      borderColor: 'divider',
                      color: 'text.secondary',
                    }
              }
            >
              {FOLLOW_UP_RANGE_LABELS[range]}
            </Button>
          );
        })}
      </Stack>

      <Typography variant="body2" color="text.secondary" className="shrink-0">
        {formatFollowUpCount(total)}
      </Typography>
    </Stack>
  );
}
