'use client';

import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { DateTime } from 'luxon';
import { useState } from 'react';
import type { EmailCampaignSequenceStep } from '@/lib/email/campaigns/types';

const BODY_PREVIEW_LENGTH = 200;

interface SequenceStepReadOnlyProps {
  step: EmailCampaignSequenceStep;
}

function formatDelayLabel(step: EmailCampaignSequenceStep): string {
  if (step.stepOrder === 1) {
    return 'Day 0';
  }

  if (step.delayMode === 'absolute' && step.scheduledDate) {
    return DateTime.fromISO(step.scheduledDate).toFormat('MMM d, yyyy');
  }

  return `+${step.delayDays}d`;
}

export default function SequenceStepReadOnly({ step }: SequenceStepReadOnlyProps) {
  const [expanded, setExpanded] = useState(false);
  const isInitial = step.stepOrder === 1;
  const delayLabel = formatDelayLabel(step);
  const isLongBody = step.body.length > BODY_PREVIEW_LENGTH;
  const displayBody =
    isLongBody && !expanded
      ? `${step.body.slice(0, BODY_PREVIEW_LENGTH).trim()}…`
      : step.body;

  return (
    <Box className="rounded-2xl border border-surface-border bg-surface p-4 md:p-5">
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}
      >
        <Typography variant="subtitle1" className="font-bold">
          Step {step.stepOrder}
          {isInitial ? ' — Initial Outreach' : ' — Follow-up'}
        </Typography>
        <Chip
          label={delayLabel}
          size="small"
          variant="outlined"
          className="rounded-lg"
        />
      </Stack>

      <Stack spacing={1.5}>
        <Box>
          <Typography variant="caption" color="text.secondary" className="uppercase">
            Subject
          </Typography>
          <Typography variant="body2" className="mt-0.5 font-medium">
            {step.subject || '—'}
          </Typography>
        </Box>

        <Box>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Typography variant="caption" color="text.secondary" className="uppercase">
              Body
            </Typography>
            {isLongBody ? (
              <IconButton
                size="small"
                aria-label={expanded ? 'Collapse body' : 'Expand body'}
                aria-expanded={expanded}
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? (
                  <ExpandLessIcon fontSize="small" />
                ) : (
                  <ExpandMoreIcon fontSize="small" />
                )}
              </IconButton>
            ) : null}
          </Stack>
          <Typography
            variant="body2"
            color="text.secondary"
            className="mt-0.5 whitespace-pre-wrap"
          >
            {displayBody || '—'}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
