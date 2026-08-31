'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatDetailDate } from '@/lib/email/campaigns/detail-utils';
import {
  CAMPAIGN_PIPELINE_COLORS,
} from '@/lib/email/campaigns/pipeline-config';
import { getCampaignSubject } from '@/lib/email/campaigns/stats';
import { withAlpha } from '@/lib/crm/pipeline/stage-color';
import type { EmailCampaign, EmailCampaignStatus } from '@/lib/email/campaigns/types';

interface CampaignPipelineCardProps {
  campaign: EmailCampaign;
  status: EmailCampaignStatus;
  draggable: boolean;
  onOpen?: (campaign: EmailCampaign) => void;
}

function formatAudienceCount(count: number): string {
  return `${count.toLocaleString()} contact${count === 1 ? '' : 's'}`;
}

export default function CampaignPipelineCard({
  campaign,
  status,
  draggable,
  onOpen,
}: CampaignPipelineCardProps) {
  const accentColor = CAMPAIGN_PIPELINE_COLORS[status];

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: campaign.id,
      disabled: !draggable,
      data: {
        status,
        campaign,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const dateLabel = campaign.launchAt
    ? formatDetailDate(campaign.launchAt)
    : formatDetailDate(campaign.createdAt);
  const dateCaption = campaign.launchAt ? 'Launch' : 'Created';

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      elevation={0}
      className={`group relative overflow-hidden rounded-xl bg-surface transition-[border-color,box-shadow,transform] duration-150 ${
        draggable ? 'cursor-grab active:cursor-grabbing' : ''
      } ${isDragging ? 'scale-[0.98]' : ''}`}
      sx={{
        border: '1px solid',
        borderColor: withAlpha(accentColor, 0.18),
        pl: 0,
        ...(draggable
          ? {
              '@media (prefers-reduced-motion: no-preference)': {
                '&:hover': {
                  borderColor: accentColor,
                  boxShadow: `0 8px 24px ${withAlpha(accentColor, 0.22)}`,
                  transform: 'translateY(-1px)',
                },
              },
              '@media (prefers-reduced-motion: reduce)': {
                '&:hover': {
                  borderColor: accentColor,
                },
              },
            }
          : {}),
      }}
      {...(draggable ? { ...listeners, ...attributes } : {})}
      onClick={() => {
        if (!isDragging) {
          onOpen?.(campaign);
        }
      }}
    >
      <Box
        aria-hidden
        className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full"
        sx={{ bgcolor: accentColor }}
      />

      <Box className="px-3.5 py-3 pl-4">
        <Typography variant="body2" className="font-semibold leading-snug">
          {campaign.name}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          className="mt-1 block truncate"
        >
          {getCampaignSubject(campaign)}
        </Typography>
        <Stack
          direction="row"
          spacing={1.5}
          className="mt-2"
          sx={{ alignItems: 'center' }}
        >
          <Typography variant="caption" color="text.secondary">
            {campaign.steps.length} email{campaign.steps.length === 1 ? '' : 's'}
          </Typography>
          {campaign.audienceCount > 0 ? (
            <Typography variant="caption" color="text.secondary">
              {formatAudienceCount(campaign.audienceCount)}
            </Typography>
          ) : null}
        </Stack>
        <Typography variant="caption" color="text.secondary" className="mt-1 block">
          {dateCaption}: {dateLabel}
        </Typography>
      </Box>
    </Paper>
  );
}
