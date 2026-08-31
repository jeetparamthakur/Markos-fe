'use client';

import DataTable from '@/components/data-table/DataTable';
import type { ManualListColumn, ManualListRow } from '@/lib/lists/types';

interface ManualListRowTableItem extends Record<string, unknown> {
  id: string;
}

function flattenRow(
  row: ManualListRow,
  columns: ManualListColumn[],
): ManualListRowTableItem {
  const item: ManualListRowTableItem = { id: row.id };

  for (const column of columns) {
    item[column.key] = row.values[column.key] ?? '';
  }

  return item;
}

interface ManualListRowsTableProps {
  rows: ManualListRow[];
  columns: ManualListColumn[];
  isLoading: boolean;
}

export default function ManualListRowsTable({
  rows,
  columns,
  isLoading,
}: ManualListRowsTableProps) {
  const tableRows = rows.map((row) => flattenRow(row, columns));
  const columnOverrides = Object.fromEntries(
    columns.map((column) => [column.key, { label: column.label }]),
  );

  return (
    <DataTable<ManualListRowTableItem>
      tableId="manual-list-rows"
      rows={tableRows}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      excludeFields={['id']}
      columnOverrides={columnOverrides}
      emptyMessage="No rows in this list yet"
      noResultsMessage="No rows match your search."
      enablePagination={rows.length > 25}
      persistPreferences={false}
    />
  );
}
