'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import type { FieldPath } from 'react-hook-form';
import {
  buildMappedPreviewRow,
  collectUsedSourceColumns,
} from '@/lib/email/lists/field-mapping-utils';
import type { ContactListImportPreview } from '@/lib/email/lists/types';
import type { ListImportWizardFormValues } from '@/lib/schemas/contact-list-import';

interface MapFieldsStepProps {
  preview: ContactListImportPreview;
}

function SourceColumnSelect({
  name,
  label,
  columns,
  usedColumns,
  currentValue,
  allowEmpty = false,
  emptyLabel = 'Select column',
}: {
  name: FieldPath<ListImportWizardFormValues>;
  label: string;
  columns: string[];
  usedColumns: Set<string>;
  currentValue: string;
  allowEmpty?: boolean;
  emptyLabel?: string;
}) {
  const { control } = useFormContext<ListImportWizardFormValues>();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          value={field.value ?? ''}
          select
          fullWidth
          label={label}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message}
          className="rounded-xl"
          slotProps={{
            select: {
              displayEmpty: allowEmpty,
            },
          }}
        >
          {allowEmpty ? (
            <MenuItem value="">
              <Typography component="span" color="text.secondary">
                {emptyLabel}
              </Typography>
            </MenuItem>
          ) : null}
          {columns.map((column) => {
            const isUsedElsewhere =
              usedColumns.has(column) && column !== currentValue;

            return (
              <MenuItem key={column} value={column} disabled={isUsedElsewhere}>
                {column}
                {isUsedElsewhere ? ' (already mapped)' : ''}
              </MenuItem>
            );
          })}
        </TextField>
      )}
    />
  );
}

export default function MapFieldsStep({ preview }: MapFieldsStepProps) {
  const { control, watch } = useFormContext<ListImportWizardFormValues>();
  const fieldMapping = watch('fieldMapping');
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'fieldMapping.additionalFields',
  });

  const emailUsedColumns = collectUsedSourceColumns(fieldMapping, {
    field: 'email',
  });
  const previewRows = preview.sampleRows
    .slice(0, 3)
    .map((row) => buildMappedPreviewRow(row, fieldMapping));
  const previewColumns =
    previewRows.length > 0 ? Object.keys(previewRows[0] ?? {}) : [];

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h6" className="font-bold">
          Map your columns
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mt-1">
          Email is required. Add any other fields you need — names are editable
          and two columns can be merged with a space.
        </Typography>
      </Box>

      <SourceColumnSelect
        name="fieldMapping.email"
        label="Email"
        columns={preview.columns}
        usedColumns={emailUsedColumns}
        currentValue={fieldMapping.email}
      />

      <Stack spacing={2}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Box>
            <Typography variant="subtitle1" className="font-semibold">
              Additional fields
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Optional contact fields with editable names and optional column
              merge.
            </Typography>
          </Box>
          <Button
            type="button"
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() =>
              append({ key: '', sourceColumn: '', secondarySourceColumn: '' })
            }
            className="shrink-0 rounded-xl"
          >
            Add field
          </Button>
        </Stack>

        {fields.length === 0 ? (
          <Alert severity="info" className="rounded-2xl">
            No additional fields yet. You can import with email only, or add
            more fields below.
          </Alert>
        ) : (
          <Stack spacing={2}>
            {fields.map((field, index) => {
              const rowUsedColumns = collectUsedSourceColumns(fieldMapping, {
                rowIndex: index,
              });
              const primaryValue =
                fieldMapping.additionalFields[index]?.sourceColumn ?? '';
              const secondaryValue =
                fieldMapping.additionalFields[index]?.secondarySourceColumn ??
                '';

              return (
                <Stack
                  key={field.id}
                  spacing={1.5}
                  className="rounded-2xl border border-border p-4"
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <Typography variant="subtitle2" className="font-semibold">
                      Field {index + 1}
                    </Typography>
                    <Button
                      type="button"
                      color="error"
                      aria-label="Remove field"
                      onClick={() => remove(index)}
                      className="shrink-0 rounded-xl"
                    >
                      <DeleteOutlineOutlinedIcon />
                    </Button>
                  </Stack>

                  <Controller
                    name={`fieldMapping.additionalFields.${index}.key`}
                    control={control}
                    render={({ field: keyField, fieldState }) => (
                      <TextField
                        {...keyField}
                        fullWidth
                        label="Field name"
                        placeholder="e.g. firstName or jobTitle"
                        error={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                        className="rounded-xl"
                      />
                    )}
                  />

                  <SourceColumnSelect
                    name={`fieldMapping.additionalFields.${index}.sourceColumn`}
                    label="Source column"
                    columns={preview.columns}
                    usedColumns={rowUsedColumns}
                    currentValue={primaryValue}
                  />

                  <SourceColumnSelect
                    name={`fieldMapping.additionalFields.${index}.secondarySourceColumn`}
                    label="Merge column (optional)"
                    columns={preview.columns}
                    usedColumns={collectUsedSourceColumns(fieldMapping, {
                      rowIndex: index,
                      field: 'secondary',
                    })}
                    currentValue={secondaryValue}
                    allowEmpty
                    emptyLabel="No merge column"
                  />
                </Stack>
              );
            })}
          </Stack>
        )}
      </Stack>

      {previewRows.length > 0 ? (
        <Box>
          <Typography variant="subtitle1" className="mb-2 font-semibold">
            Preview
          </Typography>
          <Box className="overflow-x-auto rounded-2xl border border-border">
            <Table size="small">
              <TableHead>
                <TableRow>
                  {previewColumns.map((column) => (
                    <TableCell key={column}>{column}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {previewRows.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {previewColumns.map((column) => (
                      <TableCell key={column}>{row[column] ?? '—'}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Box>
      ) : null}
    </Stack>
  );
}
