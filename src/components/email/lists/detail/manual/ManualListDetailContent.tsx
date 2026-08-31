'use client';

import AddIcon from '@mui/icons-material/Add';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import ListCampaignsSection from '@/components/email/lists/detail/ListCampaignsSection';
import ListDetailHeader from '@/components/email/lists/detail/ListDetailHeader';
import ListDetailShell from '@/components/email/lists/detail/ListDetailShell';
import ListMetricsBar from '@/components/email/lists/detail/ListMetricsBar';
import AddManualRowDialog from '@/components/email/lists/detail/manual/AddManualRowDialog';
import AppendManualImportDialog from '@/components/email/lists/detail/manual/AppendManualImportDialog';
import ManualListRowsTable from '@/components/email/lists/detail/manual/ManualListRowsTable';
import {
  useManualListDetail,
  useManualListMutations,
} from '@/hooks/useManualLists';
import { useHasPermission } from '@/hooks/useHasPermission';
import { getApiErrorMessage } from '@/lib/api';

interface ManualListDetailContentProps {
  listId: string;
}

export default function ManualListDetailContent({
  listId,
}: ManualListDetailContentProps) {
  const canUpdate = useHasPermission('manual-lists:update');
  const [addOpen, setAddOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: list,
    error: listError,
    isLoading,
    refetch,
  } = useManualListDetail(listId);

  const { addRow, isAddingRow, isAppendingImport } =
    useManualListMutations(listId);

  async function handleAddRow(values: Record<string, string>) {
    setActionError(null);

    try {
      await addRow({ values });
      setAddOpen(false);
      await refetch();
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'Unable to add row'));
      throw error;
    }
  }

  if (listError) {
    return <ListDetailShell error={listError} />;
  }

  if (!isLoading && !list) {
    return <ListDetailShell notFound />;
  }

  return (
    <ListDetailShell>
      <ListDetailHeader name={list?.name ?? null} isLoading={isLoading} />

      <ListMetricsBar stats={list?.stats} isLoading={isLoading} />

      <ListCampaignsSection
        campaigns={list?.campaigns ?? []}
        isLoading={isLoading}
      />

      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-4 md:p-6">
          <Stack spacing={3}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Typography variant="h6" className="font-bold">
                  Rows
                </Typography>
                {canUpdate ? (
                  <>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => setAddOpen(true)}
                      className="rounded-xl"
                    >
                      Add row
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<UploadFileOutlinedIcon />}
                      onClick={() => setBulkOpen(true)}
                      className="rounded-xl"
                    >
                      Bulk Upload
                    </Button>
                  </>
                ) : null}
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {(list?.rowCount ?? 0).toLocaleString()} rows
              </Typography>
            </Stack>

            {list ? (
              <ManualListRowsTable
                rows={list.rows}
                columns={list.columns}
                isLoading={isLoading}
              />
            ) : null}
          </Stack>
        </CardContent>
      </Card>

      {list ? (
        <>
          <AddManualRowDialog
            open={addOpen}
            columns={list.columns}
            isSubmitting={isAddingRow}
            error={actionError}
            onClose={() => {
              setAddOpen(false);
              setActionError(null);
            }}
            onSubmit={handleAddRow}
          />
          <AppendManualImportDialog
            open={bulkOpen}
            listId={listId}
            columns={list.columns}
            isSubmitting={isAppendingImport}
            onClose={() => setBulkOpen(false)}
            onComplete={async () => {
              await refetch();
            }}
          />
        </>
      ) : null}
    </ListDetailShell>
  );
}
