'use client';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatSourceColumnLabel } from '@/lib/email/lists/field-mapping-utils';
import type { ContactListImportPreview } from '@/lib/email/lists/types';
import type { ListImportWizardFormValues } from '@/lib/schemas/contact-list-import';

interface ReviewStepProps {
  preview: ContactListImportPreview;
  selectedFile: File;
  values: ListImportWizardFormValues;
}

export default function ReviewStep({
  preview,
  selectedFile,
  values,
}: ReviewStepProps) {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h6" className="font-bold">
          Review and import
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mt-1">
          Confirm your list details before importing contacts.
        </Typography>
      </Box>

      <Stack spacing={2} className="rounded-2xl border border-border p-4">
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            List name
          </Typography>
          <Typography variant="body2" className="font-semibold">
            {values.name}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            File
          </Typography>
          <Typography variant="body2" className="font-semibold">
            {selectedFile.name}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            Rows detected
          </Typography>
          <Typography variant="body2" className="font-semibold">
            {preview.rowCount.toLocaleString()}
          </Typography>
        </Stack>
      </Stack>

      <Box>
        <Typography variant="subtitle1" className="mb-2 font-semibold">
          Field mapping
        </Typography>
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Typography variant="body2">Email</Typography>
            <Chip
              label={values.fieldMapping.email}
              size="small"
              color="primary"
              className="rounded-lg"
            />
          </Stack>

          {values.fieldMapping.additionalFields.map((field) => (
            <Stack
              key={`${field.key}-${field.sourceColumn}-${field.secondarySourceColumn ?? ''}`}
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', justifyContent: 'space-between' }}
            >
              <Typography variant="body2">{field.key}</Typography>
              <Chip
                label={formatSourceColumnLabel(
                  field.sourceColumn,
                  field.secondarySourceColumn,
                )}
                size="small"
                className="rounded-lg"
              />
            </Stack>
          ))}
        </Stack>
      </Box>
    </Stack>
  );
}
