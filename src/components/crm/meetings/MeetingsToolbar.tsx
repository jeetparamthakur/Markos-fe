'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import ViewModuleOutlinedIcon from '@mui/icons-material/ViewModuleOutlined';
import TableRowsOutlinedIcon from '@mui/icons-material/TableRowsOutlined';
import {
  MEETING_LIST_STATUS_LABELS,
} from '@/lib/crm/meetings/status-config';
import {
  MEETING_LIST_STATUSES,
  type MeetingListStatus,
  type MeetingViewMode,
} from '@/lib/crm/meetings/types';

interface MeetingsToolbarProps {
  activeStatus: MeetingListStatus;
  total: number;
  viewMode: MeetingViewMode;
  onStatusChange: (status: MeetingListStatus) => void;
  onViewModeChange: (viewMode: MeetingViewMode) => void;
}

function formatMeetingCount(total: number): string {
  if (total === 0) {
    return 'No meetings';
  }

  if (total === 1) {
    return '1 meeting';
  }

  return `${total} meetings`;
}

export default function MeetingsToolbar({
  activeStatus,
  total,
  viewMode,
  onStatusChange,
  onViewModeChange,
}: MeetingsToolbarProps) {
  return (
    <Stack
      direction={{ xs: 'column', lg: 'row' }}
      spacing={2}
      sx={{
        alignItems: { xs: 'stretch', lg: 'center' },
        justifyContent: 'space-between',
      }}
    >
      <Stack direction="row" spacing={1} className="flex-wrap gap-y-2">
        {MEETING_LIST_STATUSES.map((status) => {
          const isActive = status === activeStatus;

          return (
            <Button
              key={status}
              size="small"
              variant={isActive ? 'contained' : 'outlined'}
              onClick={() => onStatusChange(status)}
              className="rounded-full px-4 normal-case"
              sx={
                isActive
                  ? {
                      bgcolor: '#4338CA',
                      '&:hover': { bgcolor: '#3730A3' },
                    }
                  : {
                      borderColor: 'divider',
                      color: 'text.secondary',
                    }
              }
            >
              {MEETING_LIST_STATUS_LABELS[status]}
            </Button>
          );
        })}
      </Stack>

      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Typography variant="body2" color="text.secondary" className="shrink-0">
          {formatMeetingCount(total)}
        </Typography>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewMode}
          onChange={(_event, nextViewMode: MeetingViewMode | null) => {
            if (nextViewMode) {
              onViewModeChange(nextViewMode);
            }
          }}
          aria-label="Meeting view mode"
        >
          <ToggleButton value="table" aria-label="Table view">
            <TableRowsOutlinedIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="cards" aria-label="Cards view">
            <ViewModuleOutlinedIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="calendar" aria-label="Calendar view">
            <CalendarMonthOutlinedIcon fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>
    </Stack>
  );
}
