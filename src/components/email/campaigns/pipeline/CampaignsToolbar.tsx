'use client';

import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import TableRowsOutlinedIcon from '@mui/icons-material/TableRowsOutlined';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import type { CampaignViewMode } from '@/lib/email/campaigns/types';

interface CampaignsToolbarProps {
  viewMode: CampaignViewMode;
  search: string;
  total: number;
  filteredTotal?: number;
  onViewModeChange: (viewMode: CampaignViewMode) => void;
  onSearchChange: (search: string) => void;
}

function formatCampaignCount(total: number): string {
  if (total === 0) {
    return 'No campaigns';
  }

  if (total === 1) {
    return '1 campaign';
  }

  return `${total} campaigns`;
}

export default function CampaignsToolbar({
  viewMode,
  search,
  total,
  filteredTotal,
  onViewModeChange,
  onSearchChange,
}: CampaignsToolbarProps) {
  const displayTotal = filteredTotal ?? total;
  return (
    <Stack
      direction={{ xs: 'column', lg: 'row' }}
      spacing={2}
      sx={{
        alignItems: { xs: 'stretch', lg: 'center' },
        justifyContent: 'space-between',
      }}
    >
      <TextField
        size="small"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search campaigns..."
        className="max-w-md"
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlinedIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Typography variant="body2" color="text.secondary" className="shrink-0">
          {formatCampaignCount(displayTotal)}
        </Typography>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewMode}
          onChange={(_event, nextViewMode: CampaignViewMode | null) => {
            if (nextViewMode) {
              onViewModeChange(nextViewMode);
            }
          }}
          aria-label="Campaign view mode"
        >
          <ToggleButton value="table" aria-label="Table view">
            <TableRowsOutlinedIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="pipeline" aria-label="Pipeline view">
            <ViewColumnOutlinedIcon fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>
    </Stack>
  );
}
