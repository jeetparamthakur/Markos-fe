'use client';

import ClearOutlinedIcon from '@mui/icons-material/ClearOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import ViewListOutlinedIcon from '@mui/icons-material/ViewListOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { MailboxSortKey } from '@/lib/email/mailbox-display';
import { mailboxNeedsAttention } from '@/lib/email/mailbox-display';
import type { MailboxProvider, MailboxStatus, SenderMailbox } from '@/lib/email/mailbox-types';

export type MailboxStatusFilter = MailboxStatus | 'all' | 'attention';
export type MailboxProviderFilter = MailboxProvider | 'all';
export type MailboxViewMode = 'grid' | 'list';

const MAILBOX_VIEW_MODE_STORAGE_KEY = 'mailboxes-view-mode';

const QUICK_FILTERS: Array<{ value: MailboxStatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'attention', label: 'Needs attention' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const PROVIDER_FILTERS: Array<{ value: MailboxProviderFilter; label: string }> = [
  { value: 'all', label: 'All providers' },
  { value: 'gmail', label: 'Gmail' },
  { value: 'outlook', label: 'Outlook' },
  { value: 'brevo', label: 'Brevo' },
  { value: 'smtp', label: 'SMTP' },
];

const SORT_OPTIONS: Array<{ value: MailboxSortKey; label: string }> = [
  { value: 'status', label: 'Needs attention first' },
  { value: 'sends', label: 'Highest send usage' },
  { value: 'name', label: 'Name (A–Z)' },
];

interface MailboxesToolbarProps {
  search: string;
  statusFilter: MailboxStatusFilter;
  providerFilter: MailboxProviderFilter;
  sortKey: MailboxSortKey;
  viewMode: MailboxViewMode;
  resultCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: MailboxStatusFilter) => void;
  onProviderFilterChange: (value: MailboxProviderFilter) => void;
  onSortKeyChange: (value: MailboxSortKey) => void;
  onViewModeChange: (value: MailboxViewMode) => void;
  onClearFilters?: () => void;
}

export function readMailboxViewMode(): MailboxViewMode {
  if (typeof window === 'undefined') {
    return 'list';
  }

  const stored = window.localStorage.getItem(MAILBOX_VIEW_MODE_STORAGE_KEY);
  return stored === 'grid' ? 'grid' : 'list';
}

export function persistMailboxViewMode(mode: MailboxViewMode) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(MAILBOX_VIEW_MODE_STORAGE_KEY, mode);
}

export function hasActiveMailboxFilters(
  search: string,
  statusFilter: MailboxStatusFilter,
  providerFilter: MailboxProviderFilter,
): boolean {
  return (
    search.trim().length > 0 ||
    statusFilter !== 'all' ||
    providerFilter !== 'all'
  );
}

export default function MailboxesToolbar({
  search,
  statusFilter,
  providerFilter,
  sortKey,
  viewMode,
  resultCount,
  totalCount,
  onSearchChange,
  onStatusFilterChange,
  onProviderFilterChange,
  onSortKeyChange,
  onViewModeChange,
  onClearFilters,
}: MailboxesToolbarProps) {
  const filtersActive = hasActiveMailboxFilters(search, statusFilter, providerFilter);

  return (
    <Box className="mailboxes-toolbar-panel">
      <Stack spacing={2}>
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { lg: 'center' } }}
        >
          <TextField
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search mailboxes..."
            size="small"
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon fontSize="small" className="text-muted-foreground" />
                  </InputAdornment>
                ),
                className: 'rounded-2xl bg-background/50',
              },
            }}
          />

          <Stack direction="row" spacing={1} className="w-full shrink-0 lg:w-auto">
            <FormControl size="small" className="min-w-[160px] flex-1 lg:flex-none">
              <InputLabel id="mailbox-provider-label">Provider</InputLabel>
              <Select
                labelId="mailbox-provider-label"
                value={providerFilter}
                label="Provider"
                onChange={(event) =>
                  onProviderFilterChange(event.target.value as MailboxProviderFilter)
                }
                className="rounded-2xl"
              >
                {PROVIDER_FILTERS.map((filter) => (
                  <MenuItem key={filter.value} value={filter.value}>
                    {filter.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" className="min-w-[180px] flex-1 lg:flex-none">
              <InputLabel id="mailbox-sort-label">Sort</InputLabel>
              <Select
                labelId="mailbox-sort-label"
                value={sortKey}
                label="Sort"
                onChange={(event) => onSortKeyChange(event.target.value as MailboxSortKey)}
                className="rounded-2xl"
              >
                {SORT_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack
              direction="row"
              className="rounded-2xl border border-surface-border bg-background/50 p-0.5"
              role="group"
              aria-label="View mode"
            >
              <Tooltip title="List view">
                <IconButton
                  size="small"
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => onViewModeChange('list')}
                  color={viewMode === 'list' ? 'primary' : 'default'}
                  className="rounded-xl"
                >
                  <ViewListOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Grid view">
                <IconButton
                  size="small"
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => onViewModeChange('grid')}
                  color={viewMode === 'grid' ? 'primary' : 'default'}
                  className="rounded-xl"
                >
                  <GridViewOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </Stack>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Stack direction="row" spacing={0.75} className="flex-wrap gap-y-1">
            {QUICK_FILTERS.map((filter) => (
              <Chip
                key={filter.value}
                label={filter.label}
                clickable
                color={statusFilter === filter.value ? 'primary' : 'default'}
                variant={statusFilter === filter.value ? 'filled' : 'outlined'}
                onClick={() => onStatusFilterChange(filter.value)}
                className="rounded-xl font-medium"
              />
            ))}
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary" className="whitespace-nowrap">
              {resultCount} of {totalCount}
            </Typography>
            {filtersActive && onClearFilters ? (
              <Button
                size="small"
                startIcon={<ClearOutlinedIcon />}
                onClick={onClearFilters}
                className="rounded-xl normal-case"
              >
                Clear
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Stack>
    </Box>
  );
}

export function filterMailboxes<T extends SenderMailbox>(
  mailboxes: T[],
  search: string,
  statusFilter: MailboxStatusFilter,
  providerFilter: MailboxProviderFilter,
): T[] {
  const query = search.trim().toLowerCase();

  return mailboxes.filter((mailbox) => {
    if (statusFilter === 'attention' && !mailboxNeedsAttention(mailbox)) {
      return false;
    }

    if (
      statusFilter !== 'all' &&
      statusFilter !== 'attention' &&
      mailbox.status !== statusFilter
    ) {
      return false;
    }

    if (providerFilter !== 'all' && mailbox.provider !== providerFilter) {
      return false;
    }

    if (!query) {
      return true;
    }

    return (
      mailbox.displayName.toLowerCase().includes(query) ||
      mailbox.email.toLowerCase().includes(query)
    );
  });
}
