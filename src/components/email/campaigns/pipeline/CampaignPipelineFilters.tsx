'use client';

import FilterListOutlinedIcon from '@mui/icons-material/FilterListOutlined';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState, type MouseEvent } from 'react';
import {
  countActiveSecondaryPipelineFilters,
  getActiveSecondaryPipelineFilters,
  getCampaignPipelineFilterChipLabel,
  type CampaignPipelineFilterField,
} from '@/lib/email/campaigns/pipeline-filter-config';

interface CampaignPipelineFiltersProps {
  filters: Record<string, string>;
  primaryFields: CampaignPipelineFilterField[];
  secondaryFields: CampaignPipelineFilterField[];
  onFilterChange: (key: string, value: string) => void;
  onSecondaryFiltersApply: (secondaryFilters: Record<string, string>) => void;
  onClearAllFilters: () => void;
}

interface CampaignInlineFilterSelectProps {
  field: CampaignPipelineFilterField;
  value: string;
  onChange: (value: string) => void;
}

interface CampaignPipelineMoreFiltersPopoverProps {
  secondaryFields: CampaignPipelineFilterField[];
  filters: Record<string, string>;
  activeSecondaryCount: number;
  onApply: (secondaryFilters: Record<string, string>) => void;
}

function pickSecondaryFilters(
  filters: Record<string, string>,
  secondaryFields: CampaignPipelineFilterField[],
): Record<string, string> {
  const secondaryKeys = new Set<string>(
    secondaryFields.map((field) => field.key),
  );

  return Object.fromEntries(
    Object.entries(filters).filter(([key]) => secondaryKeys.has(key)),
  );
}

function CampaignInlineFilterSelect({
  field,
  value,
  onChange,
}: CampaignInlineFilterSelectProps) {
  return (
    <TextField
      select
      size="small"
      label={field.label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="min-w-[10rem] flex-1 sm:max-w-[12rem]"
    >
      <MenuItem value="">All {field.label}</MenuItem>
      {field.options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

function CampaignPipelineMoreFiltersPopover({
  secondaryFields,
  filters,
  activeSecondaryCount,
  onApply,
}: CampaignPipelineMoreFiltersPopoverProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [draftFilters, setDraftFilters] = useState<Record<string, string>>({});

  const open = Boolean(anchorEl);
  const hasSecondaryFields = secondaryFields.length > 0;

  if (!hasSecondaryFields) {
    return null;
  }

  function handleOpen(event: MouseEvent<HTMLElement>) {
    setDraftFilters(pickSecondaryFilters(filters, secondaryFields));
    setAnchorEl(event.currentTarget);
  }

  function handleClose() {
    setAnchorEl(null);
  }

  function handleDraftChange(key: string, value: string) {
    setDraftFilters((current) => {
      if (!value.trim()) {
        const next = { ...current };
        delete next[key];
        return next;
      }

      return { ...current, [key]: value };
    });
  }

  function handleApply() {
    onApply(draftFilters);
    handleClose();
  }

  function handleClear() {
    setDraftFilters({});
    onApply({});
    handleClose();
  }

  return (
    <>
      <Badge
        color="primary"
        badgeContent={activeSecondaryCount}
        invisible={activeSecondaryCount === 0}
      >
        <Button
          variant={activeSecondaryCount > 0 ? 'contained' : 'outlined'}
          size="small"
          startIcon={<FilterListOutlinedIcon fontSize="small" />}
          onClick={handleOpen}
          className="shrink-0 rounded-xl"
        >
          More filters
        </Button>
      </Badge>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            className: 'mt-2 w-[min(100vw-2rem,28rem)] rounded-2xl p-4',
          },
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle2" className="font-semibold">
              More filters
            </Typography>
            <Typography variant="body2" color="text.secondary" className="mt-1">
              Refine by region and audience list.
            </Typography>
          </Box>

          <Box className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {secondaryFields.map((field) => (
              <TextField
                key={field.key}
                select
                size="small"
                label={field.label}
                value={draftFilters[field.key] ?? ''}
                onChange={(event) =>
                  handleDraftChange(field.key, event.target.value)
                }
                fullWidth
              >
                <MenuItem value="">All {field.label}</MenuItem>
                {field.options.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            ))}
          </Box>

          <Stack direction="row" spacing={1} className="justify-end">
            <Button variant="outlined" size="small" onClick={handleClear}>
              Clear all
            </Button>
            <Button variant="contained" size="small" onClick={handleApply}>
              Apply filters
            </Button>
          </Stack>
        </Stack>
      </Popover>
    </>
  );
}

export default function CampaignPipelineFilters({
  filters,
  primaryFields,
  secondaryFields,
  onFilterChange,
  onSecondaryFiltersApply,
  onClearAllFilters,
}: CampaignPipelineFiltersProps) {
  const activeSecondaryCount = countActiveSecondaryPipelineFilters(
    filters,
    secondaryFields,
  );
  const activeSecondaryFilters = getActiveSecondaryPipelineFilters(
    filters,
    secondaryFields,
  );
  const allFields = [...primaryFields, ...secondaryFields];
  const hasActiveFilters = Object.values(filters).some(
    (value) => value.trim().length > 0,
  );

  return (
    <Paper className="rounded-2xl p-4">
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2}
          sx={{ alignItems: { lg: 'center' } }}
        >
          {primaryFields.length > 0 ? (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              className="flex-1 flex-wrap"
            >
              {primaryFields.map((field) => (
                <CampaignInlineFilterSelect
                  key={field.key}
                  field={field}
                  value={filters[field.key] ?? ''}
                  onChange={(value) => onFilterChange(field.key, value)}
                />
              ))}
            </Stack>
          ) : null}

          <Box className="flex shrink-0 justify-start lg:ml-auto lg:justify-end">
            <CampaignPipelineMoreFiltersPopover
              secondaryFields={secondaryFields}
              filters={filters}
              activeSecondaryCount={activeSecondaryCount}
              onApply={onSecondaryFiltersApply}
            />
          </Box>
        </Stack>

        {activeSecondaryFilters.length > 0 ? (
          <Stack direction="row" spacing={1} className="flex-wrap gap-y-2">
            {activeSecondaryFilters.map(([fieldKey, value]) => (
              <Chip
                key={`${fieldKey}:${value}`}
                label={getCampaignPipelineFilterChipLabel(
                  fieldKey,
                  value,
                  allFields,
                )}
                size="small"
                color="primary"
                variant="outlined"
                className="font-medium"
                onDelete={() => onFilterChange(fieldKey, '')}
              />
            ))}
          </Stack>
        ) : null}

        {hasActiveFilters ? (
          <Box>
            <Button variant="text" size="small" onClick={onClearAllFilters}>
              Clear all filters
            </Button>
          </Box>
        ) : null}
      </Stack>
    </Paper>
  );
}
