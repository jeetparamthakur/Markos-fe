'use client';

import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { getApiErrorMessage, manualListService } from '@/lib/api';
import type { ManualListColumn } from '@/lib/lists/types';

interface ManualListColumnMappingState {
  listColumnKey: string;
  sourceColumn: string;
}

interface AppendManualImportDialogProps {
  open: boolean;
  listId: string;
  columns: ManualListColumn[];
  isSubmitting: boolean;
  onClose: () => void;
  onComplete: () => Promise<void>;
}

export default function AppendManualImportDialog({
  open,
  listId,
  columns,
  isSubmitting,
  onClose,
  onComplete,
}: AppendManualImportDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewColumns, setPreviewColumns] = useState<string[]>([]);
  const [mappings, setMappings] = useState<ManualListColumnMappingState[]>(() =>
    columns.map((column) => ({
      listColumnKey: column.key,
      sourceColumn: '',
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  function resetMappings() {
    setMappings(
      columns.map((column) => ({
        listColumnKey: column.key,
        sourceColumn: '',
      })),
    );
  }

  function handleClose() {
    setSelectedFile(null);
    setPreviewColumns([]);
    setError(null);
    resetMappings();
    onClose();
  }

  async function handleFileSelect(file: File) {
    setError(null);
    setSelectedFile(file);
    setIsPreviewLoading(true);

    try {
      const preview = await manualListService.previewAppendImport(listId, file);
      setPreviewColumns(preview.columns);
      setMappings(
        columns.map((column) => {
          const matched =
            preview.columns.find(
              (source) =>
                source.toLowerCase() === column.label.toLowerCase() ||
                source.toLowerCase() === column.key.toLowerCase(),
            ) ?? '';
          return { listColumnKey: column.key, sourceColumn: matched };
        }),
      );
    } catch (uploadError) {
      setError(getApiErrorMessage(uploadError, 'Unable to preview file'));
    } finally {
      setIsPreviewLoading(false);
    }
  }

  async function handleImport() {
    if (!selectedFile) {
      return;
    }

    setError(null);

    try {
      await manualListService.appendImport(listId, selectedFile, {
        columnMappings: mappings.filter((mapping) => mapping.sourceColumn.trim()),
      });
      await onComplete();
      handleClose();
    } catch (importError) {
      setError(getApiErrorMessage(importError, 'Unable to import rows'));
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
      <DialogTitle>Bulk upload rows</DialogTitle>
      <DialogContent>
        <Stack spacing={2} className="pt-1">
          {error ? (
            <Alert severity="error" className="rounded-2xl">
              {error}
            </Alert>
          ) : null}

          {!selectedFile ? (
            <Box className="rounded-2xl border border-dashed border-border p-6 text-center">
              <UploadFileOutlinedIcon className="mb-2 text-text-secondary" />
              <Typography variant="body2" color="text.secondary" className="mb-3">
                Upload a CSV or Excel file to append rows to this list.
              </Typography>
              <Button variant="outlined" component="label" disabled={isPreviewLoading}>
                {isPreviewLoading ? 'Previewing…' : 'Choose file'}
                <input
                  hidden
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void handleFileSelect(file);
                    }
                  }}
                />
              </Button>
            </Box>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary">
                File: {selectedFile.name}
              </Typography>
              {mappings.map((mapping) => {
                const column = columns.find(
                  (item) => item.key === mapping.listColumnKey,
                );

                return (
                  <TextField
                    key={mapping.listColumnKey}
                    select
                    label={column?.label ?? mapping.listColumnKey}
                    value={mapping.sourceColumn}
                    onChange={(event) =>
                      setMappings((current) =>
                        current.map((item) =>
                          item.listColumnKey === mapping.listColumnKey
                            ? { ...item, sourceColumn: event.target.value }
                            : item,
                        ),
                      )
                    }
                    fullWidth
                  >
                    <MenuItem value="">Skip column</MenuItem>
                    {previewColumns.map((columnName) => (
                      <MenuItem key={columnName} value={columnName}>
                        {columnName}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              })}
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions className="px-6 pb-4">
        <Button onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        {selectedFile ? (
          <Button
            variant="contained"
            onClick={() => void handleImport()}
            disabled={isSubmitting}
          >
            Import rows
          </Button>
        ) : null}
      </DialogActions>
    </Dialog>
  );
}
