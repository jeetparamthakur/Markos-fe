'use client';

import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DataTable from '@/components/data-table/DataTable';
import { useContactLists } from '@/hooks/useContactLists';
import { useHasPermission } from '@/hooks/useHasPermission';
import { useManualLists } from '@/hooks/useManualLists';
import { useOrgPath } from '@/hooks/useOrgPath';
import type { ContactList } from '@/lib/email/lists/types';
import type { ManualListSummary } from '@/lib/lists/types';

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCount(value: number): string {
  return value.toLocaleString();
}

export default function ListsContent() {
  const router = useRouter();
  const toOrgPath = useOrgPath();
  const { lists: contactLists, isLoading: isContactListsLoading } =
    useContactLists();
  const { lists: manualLists, isLoading: isManualListsLoading } =
    useManualLists();
  const canViewManualLists = useHasPermission('manual-lists:read');

  return (
    <Stack spacing={3}>
      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-4 md:p-6">
          <Box className="mb-4">
            <Typography variant="h6" className="font-bold">
              Imported lists
            </Typography>
            <Typography variant="body2" color="text.secondary" className="mt-1">
              Contact lists imported from CSV or Excel files.
            </Typography>
          </Box>

          <DataTable<ContactList>
            tableId="contact-lists"
            rows={contactLists}
            getRowId={(row) => row.id}
            isLoading={isContactListsLoading}
            onRowClick={(row) =>
              router.push(toOrgPath(`/email/lists/${row.id}`))
            }
            excludeFields={['id', 'updatedAt']}
            emptyMessage="No imported lists yet. Add your first list to get started."
            noResultsMessage="No lists match your search."
            searchPlaceholder="Search imported lists..."
            columnOverrides={{
              name: { label: 'List name' },
              contactCount: {
                label: 'Contacts',
                render: (row) => formatCount(row.contactCount),
              },
              createdAt: {
                label: 'Created',
                render: (row) => formatDate(row.createdAt),
              },
            }}
          />
        </CardContent>
      </Card>

      {canViewManualLists ? (
        <Card className="dashboard-panel rounded-2xl shadow-none">
          <CardContent className="p-4 md:p-6">
            <Box className="mb-4">
              <Typography variant="h6" className="font-bold">
                Manual lists
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-1">
                Lists created with custom column headers and row data.
              </Typography>
            </Box>

            <DataTable<ManualListSummary>
              tableId="manual-lists"
              rows={manualLists}
              getRowId={(row) => row.id}
              isLoading={isManualListsLoading}
              onRowClick={(row) =>
                router.push(toOrgPath(`/email/lists/manual/${row.id}`))
              }
              excludeFields={['id', 'updatedAt']}
              emptyMessage="No manual lists yet. Add a manual list to get started."
              noResultsMessage="No lists match your search."
              searchPlaceholder="Search manual lists..."
              columnOverrides={{
                name: { label: 'List name' },
                rowCount: {
                  label: 'Rows',
                  render: (row) => formatCount(row.rowCount),
                },
                columnCount: {
                  label: 'Columns',
                  render: (row) => formatCount(row.columnCount),
                },
                createdAt: {
                  label: 'Created',
                  render: (row) => formatDate(row.createdAt),
                },
              }}
            />
          </CardContent>
        </Card>
      ) : null}
    </Stack>
  );
}
