'use client';

import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useNotify } from '@/hooks/useNotify';
import { getApiErrorMessage } from '@/lib/api';
import {
  BILLING_DOCUMENT_TYPES,
  BILLING_DOCUMENT_TYPE_LABELS,
  deleteBillingDocument,
  formatBillingAmount,
  formatFileSize,
  getBillingDocumentDownloadUrl,
  uploadBillingDocument,
  getTenantSubscription,
  type BillingDocumentSummary,
  type BillingDocumentType,
  type TenantSubscriptionResponse,
} from '@/lib/api/platform-billing';

const ACCEPTED_EXTENSIONS = '.pdf,.png,.jpg,.jpeg,.webp';

interface PlatformTenantBillingDocumentsProps {
  tenantId: string;
  subscription: TenantSubscriptionResponse;
  onChanged: (subscription: TenantSubscriptionResponse) => void;
}

export default function PlatformTenantBillingDocuments({
  tenantId,
  subscription,
  onChanged,
}: PlatformTenantBillingDocumentsProps) {
  const { notifySuccess, notifyError } = useNotify();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<BillingDocumentType>('invoice');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [amount, setAmount] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BillingDocumentSummary | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  function resetUploadForm() {
    setSelectedFile(null);
    setDocumentType('invoice');
    setInvoiceNumber('');
    setInvoiceDate('');
    setAmount('');

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) {
      notifyError('Choose a file to upload');
      return;
    }

    setIsUploading(true);

    try {
      let amountCents: number | undefined;

      if (amount.trim()) {
        const parsed = Number(amount);

        if (!Number.isFinite(parsed) || parsed < 0) {
          throw new Error('Document amount must be a valid non-negative number');
        }

        amountCents = Math.round(parsed * 100);
      }

      await uploadBillingDocument(tenantId, {
        file: selectedFile,
        documentType,
        invoiceNumber: invoiceNumber.trim() || null,
        invoiceDate: invoiceDate || null,
        amountCents,
      });

      const updated = await getTenantSubscription(tenantId);
      onChanged(updated);
      resetUploadForm();
      notifySuccess('Billing document uploaded');
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Unable to upload billing document'));
    } finally {
      setIsUploading(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);

    try {
      const updated = await deleteBillingDocument(tenantId, deleteTarget.id);
      onChanged(updated);
      notifySuccess('Billing document deleted');
      setDeleteTarget(null);
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Unable to delete billing document'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Card className="dashboard-panel surface-panel rounded-2xl shadow-none">
        <CardContent className="px-6 py-5">
          <Stack spacing={3}>
            <Box>
              <Typography variant="h6" className="font-bold">
                Billing documents
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-1">
                Upload invoices, contracts, and receipts for this organization.
              </Typography>
            </Box>

            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  select
                  label="Document type"
                  value={documentType}
                  onChange={(event) =>
                    setDocumentType(event.target.value as BillingDocumentType)
                  }
                  fullWidth
                >
                  {BILLING_DOCUMENT_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {BILLING_DOCUMENT_TYPE_LABELS[type]}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Invoice / reference #"
                  value={invoiceNumber}
                  onChange={(event) => setInvoiceNumber(event.target.value)}
                  fullWidth
                />
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Document date"
                  type="date"
                  value={invoiceDate}
                  onChange={(event) => setInvoiceDate(event.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                  fullWidth
                />
                <TextField
                  label="Amount"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0.00"
                  type="number"
                  slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
                  fullWidth
                />
              </Stack>

              <Box>
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPTED_EXTENSIONS}
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Box
                  component="button"
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={isUploading}
                  className="w-full rounded-2xl border-2 border-dashed border-border bg-background p-8 text-left transition-colors hover:border-primary hover:bg-primary-soft/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Stack spacing={1.5} sx={{ alignItems: 'center' }}>
                    <Box className="rounded-2xl bg-primary-soft p-3 text-primary">
                      <CloudUploadOutlinedIcon fontSize="large" />
                    </Box>
                    <Typography variant="subtitle1" className="font-semibold">
                      {selectedFile ? selectedFile.name : 'Choose a file'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      PDF or image up to 10 MB
                    </Typography>
                  </Stack>
                </Box>
              </Box>

              <Box>
                <Button
                  variant="contained"
                  startIcon={<CloudUploadOutlinedIcon />}
                  disabled={!selectedFile || isUploading}
                  onClick={() => void handleUpload()}
                  className="rounded-xl"
                >
                  {isUploading ? 'Uploading…' : 'Upload document'}
                </Button>
              </Box>
            </Stack>

            {subscription.documents.length === 0 ? (
              <Box className="rounded-2xl border border-dashed border-border px-6 py-10 text-center">
                <InsertDriveFileOutlinedIcon
                  className="mb-2 text-text-secondary"
                  fontSize="large"
                />
                <Typography variant="body2" color="text.secondary">
                  No billing documents uploaded yet.
                </Typography>
              </Box>
            ) : (
              <Box className="overflow-x-auto rounded-2xl border border-border">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>File</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Reference</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Uploaded</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {subscription.documents.map((document) => (
                      <TableRow key={document.id} hover>
                        <TableCell>
                          <Stack spacing={0.25}>
                            <Typography variant="body2" className="font-medium">
                              {document.originalFilename}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatFileSize(document.sizeBytes)}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          {BILLING_DOCUMENT_TYPE_LABELS[document.documentType]}
                        </TableCell>
                        <TableCell>{document.invoiceNumber ?? '—'}</TableCell>
                        <TableCell>
                          {formatBillingAmount(
                            document.amountCents,
                            subscription.currency,
                          )}
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.25}>
                            <Typography variant="body2">
                              {new Date(document.createdAt).toLocaleDateString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {document.uploadedByEmail}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <Stack
                            direction="row"
                            spacing={0.5}
                            sx={{ justifyContent: 'flex-end' }}
                          >
                            <IconButton
                              aria-label={`Download ${document.originalFilename}`}
                              component="a"
                              href={getBillingDocumentDownloadUrl(
                                tenantId,
                                document.id,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="small"
                            >
                              <DownloadOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              aria-label={`Delete ${document.originalFilename}`}
                              color="error"
                              size="small"
                              onClick={() => setDeleteTarget(document)}
                            >
                              <DeleteOutlineOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteTarget != null}
        title="Delete billing document?"
        description={
          deleteTarget
            ? `This will permanently remove ${deleteTarget.originalFilename}.`
            : ''
        }
        variant="destructive"
        confirmLabel="Delete"
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}
