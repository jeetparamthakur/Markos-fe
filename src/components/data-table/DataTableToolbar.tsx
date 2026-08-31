'use client';

import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { dataTableClassNames } from './dataTableStyles';
import DataTableFilterPanel, {
  DataTableFilterButton,
} from './DataTableFilterPanel';
import {
  getActiveFieldFilters,
  type FieldFilter,
} from './filterTableRows';

interface FilterColumnOption {
  field: string;
  label: string;
}

interface DataTableToolbarProps {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchPlaceholder?: string;
  filterOpen?: boolean;
  filterActive?: boolean;
  onFilterToggle?: () => void;
  filterColumns?: FilterColumnOption[];
  fieldFilters?: FieldFilter[];
  onFilterApply?: (filters: FieldFilter[]) => void;
  filterSession?: number;
  filteredCount?: number;
  totalCount?: number;
  toolbarActions?: ReactNode;
}

function getFilterLabel(
  filter: FieldFilter,
  columns: FilterColumnOption[],
): string {
  const column = columns.find((item) => item.field === filter.field);
  return `${column?.label ?? filter.field}: ${filter.value}`;
}

export default function DataTableToolbar({
  searchQuery,
  onSearchQueryChange,
  searchPlaceholder = 'Search...',
  filterOpen = false,
  filterActive = false,
  onFilterToggle,
  filterColumns = [],
  fieldFilters = [],
  onFilterApply,
  filterSession = 0,
  filteredCount = 0,
  totalCount = 0,
  toolbarActions,
}: DataTableToolbarProps) {
  const activeFilters = getActiveFieldFilters(fieldFilters);

  function handleRemoveFilter(filterToRemove: FieldFilter) {
    if (!onFilterApply) {
      return;
    }

    onFilterApply(
      activeFilters.filter(
        (filter) =>
          !(
            filter.field === filterToRemove.field &&
            filter.value === filterToRemove.value
          ),
      ),
    );
  }

  return (
    <Box className={`${dataTableClassNames.toolbar} px-4 py-4`}>
      <Box className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <TextField
          value={searchQuery}
          onChange={(event) => onSearchQueryChange(event.target.value)}
          placeholder={searchPlaceholder}
          size="small"
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="Clear search"
                    size="small"
                    onClick={() => onSearchQueryChange('')}
                    edge="end"
                  >
                    <CloseOutlinedIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            },
          }}
          className="max-w-xl rounded-xl"
        />

        <Stack
          direction="row"
          spacing={2}
          className="shrink-0 items-center justify-between lg:justify-end"
        >
          <Typography variant="caption" color="text.secondary" className="whitespace-nowrap">
            Showing {filteredCount} of {totalCount}
          </Typography>

          <Box className={dataTableClassNames.iconButtonGroup}>
            {onFilterToggle ? (
              <DataTableFilterButton
                active={filterActive}
                open={filterOpen}
                activeFilterCount={activeFilters.length}
                onClick={onFilterToggle}
              />
            ) : null}
            {toolbarActions}
          </Box>
        </Stack>
      </Box>

      {onFilterApply ? (
        <DataTableFilterPanel
          key={filterSession}
          open={filterOpen}
          columns={filterColumns}
          initialFieldFilters={fieldFilters}
          onApply={onFilterApply}
          onClose={onFilterToggle ?? (() => undefined)}
        />
      ) : null}

      {activeFilters.length > 0 && onFilterApply ? (
        <Stack direction="row" spacing={1} className="mt-3 flex-wrap">
          {activeFilters.map((filter) => (
            <Chip
              key={`${filter.field}:${filter.value}`}
              label={getFilterLabel(filter, filterColumns)}
              size="small"
              onDelete={() => handleRemoveFilter(filter)}
              className="font-medium"
              color="primary"
              variant="outlined"
            />
          ))}
        </Stack>
      ) : null}
    </Box>
  );
}
