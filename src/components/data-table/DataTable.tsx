'use client';

import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useMemo, useState } from 'react';
import ColumnSettingsDialog, {
  ColumnSettingsButton,
} from './ColumnSettingsDialog';
import DataTableEmptyState from './DataTableEmptyState';
import DataTablePagination from './DataTablePagination';
import DataTableSkeleton from './DataTableSkeleton';
import DataTableToolbar from './DataTableToolbar';
import { dataTableClassNames, dataTableSx } from './dataTableStyles';
import {
  filterTableRows,
  isFieldFilterActive,
  type FieldFilter,
} from './filterTableRows';
import { formatCellValue } from './formatCellValue';
import {
  clampPage,
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE_SIZE_OPTIONS,
  paginateRows,
} from './paginateRows';
import type { DataTableProps } from './types';
import { useTableColumns } from './useTableColumns';

export default function DataTable<T extends object>({
  tableId,
  rows,
  getRowId,
  excludeFields = [],
  columnOverrides,
  isLoading = false,
  emptyMessage = 'No rows to display',
  noResultsMessage = 'No matching results. Try a different search term or field.',
  enableSearch = true,
  searchPlaceholder = 'Search...',
  enablePagination = true,
  defaultPageSize = DEFAULT_PAGE_SIZE,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onRowClick,
  rowActions,
  persistPreferences = true,
  includeFields = [],
}: DataTableProps<T>) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsSession, setSettingsSession] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterSession, setFilterSession] = useState(0);
  const [fieldFilters, setFieldFilters] = useState<FieldFilter[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const {
    visibleColumns,
    allColumns,
    searchableFields,
    isLoading: isPreferencesLoading,
    hasUserOverride,
    saveUserPreferences,
    saveTeamDefaults,
    resetUserPreferences,
    isSaving,
    saveError,
  } = useTableColumns({
    tableName: tableId,
    rows,
    excludeFields,
    columnOverrides,
    persistPreferences,
    includeFields,
  });

  const columnOptions = useMemo(
    () =>
      allColumns.map((column) => ({
        field: column.field,
        label: column.label,
      })),
    [allColumns],
  );

  const filteredRows = useMemo(
    () =>
      enableSearch
        ? filterTableRows({
            rows,
            searchQuery,
            searchableFields,
            fieldFilters,
          })
        : rows,
    [enableSearch, fieldFilters, rows, searchQuery, searchableFields],
  );

  function handleSearchQueryChange(query: string) {
    setSearchQuery(query);
    setPage(0);
  }

  function handleFilterApply(filters: FieldFilter[]) {
    setFieldFilters(filters);
    setPage(0);
  }

  const safePage = useMemo(
    () => clampPage(page, filteredRows.length, pageSize),
    [filteredRows.length, page, pageSize],
  );

  const paginatedRows = useMemo(
    () =>
      enablePagination
        ? paginateRows(filteredRows, safePage, pageSize)
        : filteredRows,
    [enablePagination, filteredRows, pageSize, safePage],
  );

  const showSkeleton = isLoading || isPreferencesLoading;
  const filterActive = isFieldFilterActive(fieldFilters);
  const showColumnSettings = persistPreferences;

  const columnSettingsButton = showColumnSettings ? (
    <ColumnSettingsButton
      active={settingsOpen}
      onClick={() => {
        setSettingsSession((current) => current + 1);
        setSettingsOpen(true);
      }}
    />
  ) : null;

  if (showSkeleton) {
    return <DataTableSkeleton />;
  }

  if (rows.length === 0) {
    return (
      <DataTableEmptyState
        icon={<InboxOutlinedIcon />}
        title={emptyMessage}
        description="There is nothing to display in this table yet."
      />
    );
  }

  return (
    <>
      {enableSearch ? (
        <DataTableToolbar
          searchQuery={searchQuery}
          onSearchQueryChange={handleSearchQueryChange}
          searchPlaceholder={searchPlaceholder}
          filterOpen={filterOpen}
          filterActive={filterActive}
          onFilterToggle={() => {
            setFilterOpen((current) => {
              if (!current) {
                setFilterSession((session) => session + 1);
              }
              return !current;
            });
          }}
          filterColumns={columnOptions}
          fieldFilters={fieldFilters}
          onFilterApply={handleFilterApply}
          filterSession={filterSession}
          filteredCount={filteredRows.length}
          totalCount={rows.length}
          toolbarActions={columnSettingsButton}
        />
      ) : (
        <Box
          className={`${dataTableClassNames.toolbar} flex items-center justify-end px-4 py-4`}
        >
          <Box className={dataTableClassNames.iconButtonGroup}>
            {columnSettingsButton}
          </Box>
        </Box>
      )}

      {filteredRows.length === 0 ? (
        <DataTableEmptyState
          icon={<SearchOffOutlinedIcon />}
          title="No matching results"
          description={noResultsMessage}
        />
      ) : (
        <>
          <TableContainer className={dataTableClassNames.scrollContainer}>
            <Table>
              <TableHead className={dataTableClassNames.headSticky}>
                <TableRow>
                  {visibleColumns.map((column) => (
                    <TableCell
                      key={column.field}
                      align={column.align}
                      sx={dataTableSx.headCell}
                      className={
                        column.field === 'actions'
                          ? 'data-table-actions-sticky'
                          : undefined
                      }
                    >
                      {column.label}
                    </TableCell>
                  ))}
                  {rowActions ? (
                    <TableCell align="right" sx={dataTableSx.headCell}>
                      Actions
                    </TableCell>
                  ) : null}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRows.map((row) => (
                  <TableRow
                    key={getRowId(row)}
                    hover={Boolean(onRowClick)}
                    className={
                      onRowClick
                        ? `cursor-pointer ${dataTableClassNames.rowHover}`
                        : dataTableClassNames.rowHover
                    }
                    onClick={
                      onRowClick
                        ? () => {
                            onRowClick(row);
                          }
                        : undefined
                    }
                  >
                    {visibleColumns.map((column) => (
                      <TableCell
                        key={column.field}
                        align={column.align}
                        sx={dataTableSx.bodyCell}
                        className={
                          column.field === 'actions'
                            ? 'data-table-actions-sticky'
                            : undefined
                        }
                      >
                        {column.render
                          ? column.render(row)
                          : formatCellValue(
                              (row as Record<string, unknown>)[column.field],
                            )}
                      </TableCell>
                    ))}
                    {rowActions ? (
                      <TableCell
                        align="right"
                        sx={dataTableSx.actionsCell}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {rowActions(row)}
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {enablePagination ? (
            <DataTablePagination
              page={safePage}
              pageSize={pageSize}
              totalRows={filteredRows.length}
              pageSizeOptions={pageSizeOptions}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          ) : null}
        </>
      )}

      <ColumnSettingsDialog
        key={settingsSession}
        open={settingsOpen}
        tableName={tableId}
        initialColumns={allColumns}
        hasUserOverride={hasUserOverride}
        isSaving={isSaving}
        saveError={saveError}
        onClose={() => setSettingsOpen(false)}
        onSaveUserPreferences={async (columns) => {
          await saveUserPreferences(columns);
        }}
        onSaveTeamDefaults={async (columns) => {
          await saveTeamDefaults(columns);
        }}
        onResetUserPreferences={async () => {
          await resetUserPreferences();
        }}
      />
    </>
  );
}
