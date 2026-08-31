'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { resolveManualListColumnKeys } from '@/lib/lists/column-utils';
import type { ManualListBuilderFormValues } from '@/lib/schemas/manual-list';

export default function ManualListColumnEditor() {
  const { control } = useFormContext<ManualListBuilderFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'columns',
  });
  const watchedColumns = useWatch({ control, name: 'columns' });
  const resolvedColumns = resolveManualListColumnKeys(
    (watchedColumns ?? []).map((column) => column.label),
  );

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Box>
          <Typography variant="subtitle1" className="font-semibold">
            Column headers
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define the fields for your list. Each header becomes a column in the
            table preview below.
          </Typography>
        </Box>
        <Button
          type="button"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => append({ label: '' })}
          className="shrink-0 rounded-xl"
        >
          Add column
        </Button>
      </Stack>

      {fields.length === 0 ? (
        <Alert severity="info" className="rounded-2xl">
          Add at least one column header to start building your list.
        </Alert>
      ) : (
        <Stack spacing={2}>
          {fields.map((field, index) => {
            const resolved = resolvedColumns[index];
            const keyHint = resolved?.key
              ? `Key: ${resolved.key}`
              : 'Enter a valid header name';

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
                    Column {index + 1}
                  </Typography>
                  <Button
                    type="button"
                    color="error"
                    aria-label="Remove column"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    className="shrink-0 rounded-xl"
                  >
                    <DeleteOutlineOutlinedIcon />
                  </Button>
                </Stack>

                <Controller
                  name={`columns.${index}.label`}
                  control={control}
                  render={({ field: labelField, fieldState }) => (
                    <TextField
                      {...labelField}
                      fullWidth
                      label="Header name"
                      placeholder="e.g. Product, Price, Status"
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message ?? keyHint}
                      className="rounded-xl"
                    />
                  )}
                />
              </Stack>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
