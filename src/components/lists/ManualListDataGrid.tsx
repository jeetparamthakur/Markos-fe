'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { resolveManualListColumnKeys } from '@/lib/lists/column-utils';
import type { ManualListBuilderFormValues } from '@/lib/schemas/manual-list';

function createEmptyRowValues(keys: string[]): Record<string, string> {
  return Object.fromEntries(keys.map((key) => [key, '']));
}

export default function ManualListDataGrid() {
  const { control } = useFormContext<ManualListBuilderFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'rows',
  });
  const watchedColumns = useWatch({ control, name: 'columns' });
  const resolvedColumns = resolveManualListColumnKeys(
    (watchedColumns ?? []).map((column) => column.label),
  ).filter((column) => column.key);
  const columnKeys = resolvedColumns.map((column) => column.key);

  function handleAddRow() {
    append({ values: createEmptyRowValues(columnKeys) });
  }

  const hasColumns = resolvedColumns.length > 0;

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Box>
          <Typography variant="subtitle1" className="font-semibold">
            Data and preview
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Enter row values below. The table updates live as you type.
          </Typography>
        </Box>
        <Button
          type="button"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={handleAddRow}
          disabled={!hasColumns}
          className="shrink-0 rounded-xl"
        >
          Add row
        </Button>
      </Stack>

      {!hasColumns ? (
        <Alert severity="info" className="rounded-2xl">
          Add column headers above to start entering data.
        </Alert>
      ) : fields.length === 0 ? (
        <Alert severity="info" className="rounded-2xl">
          No rows yet. Add a row to populate your list, or save an empty list
          with columns only.
        </Alert>
      ) : (
        <Box className="overflow-x-auto rounded-2xl border border-border">
          <Table size="small">
            <TableHead>
              <TableRow>
                {resolvedColumns.map((column) => (
                  <TableCell key={column.key}>{column.label || column.key}</TableCell>
                ))}
                <TableCell align="right" className="w-16">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fields.map((field, rowIndex) => (
                <TableRow key={field.id}>
                  {resolvedColumns.map((column) => (
                    <TableCell key={`${field.id}-${column.key}`}>
                      <Controller
                        name={`rows.${rowIndex}.values.${column.key}`}
                        control={control}
                        defaultValue=""
                        render={({ field: cellField }) => (
                          <TextField
                            {...cellField}
                            value={cellField.value ?? ''}
                            size="small"
                            placeholder="Enter value"
                            fullWidth
                            className="rounded-xl"
                          />
                        )}
                      />
                    </TableCell>
                  ))}
                  <TableCell align="right">
                    <Button
                      type="button"
                      color="error"
                      aria-label="Remove row"
                      onClick={() => remove(rowIndex)}
                      className="rounded-xl"
                    >
                      <DeleteOutlineOutlinedIcon />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Stack>
  );
}
