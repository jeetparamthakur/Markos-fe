'use client';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  MERGE_TAGS,
  formatMergeToken,
} from '@/lib/email/campaigns/merge-tags';

interface MergeTagBarProps {
  onInsert: (token: string) => void;
}

export default function MergeTagBar({ onInsert }: MergeTagBarProps) {
  return (
    <Stack spacing={0.75}>
      <Typography variant="caption" color="text.secondary">
        Merge tags
      </Typography>
      <Stack direction="row" spacing={0.75} className="flex-wrap">
        {MERGE_TAGS.map((tag) => (
          <Chip
            key={tag.token}
            label={tag.label}
            size="small"
            clickable
            onClick={() => onInsert(formatMergeToken(tag.token))}
            className="rounded-lg font-medium"
            sx={{
              backgroundColor: 'color-mix(in srgb, var(--theme-primary) 12%, transparent)',
              color: 'var(--theme-primary)',
              '&:hover': {
                backgroundColor:
                  'color-mix(in srgb, var(--theme-primary) 20%, transparent)',
              },
            }}
          />
        ))}
      </Stack>
    </Stack>
  );
}
