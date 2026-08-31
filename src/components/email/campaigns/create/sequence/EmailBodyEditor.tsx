'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { renderMergeTagPreview } from '@/lib/email/campaigns/merge-tags';

type EditorMode = 'write' | 'preview';

interface EmailBodyEditorProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSelectionChange?: (start: number, end: number) => void;
  error?: string;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export default function EmailBodyEditor({
  id,
  value,
  onChange,
  onSelectionChange,
  error,
  inputRef,
}: EmailBodyEditorProps) {
  const [mode, setMode] = useState<EditorMode>('write');

  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Typography variant="caption" color="text.secondary">
          Email body *
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={mode}
          onChange={(_, nextMode: EditorMode | null) => {
            if (nextMode) {
              setMode(nextMode);
            }
          }}
          className="rounded-xl"
        >
          <ToggleButton value="write" className="px-3 capitalize">
            Write
          </ToggleButton>
          <ToggleButton value="preview" className="px-3 capitalize">
            Preview
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {mode === 'write' ? (
        <TextField
          id={id}
          inputRef={inputRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onSelect={(event) => {
            const target = event.target as HTMLTextAreaElement;
            onSelectionChange?.(target.selectionStart, target.selectionEnd);
          }}
          onKeyUp={(event) => {
            const target = event.currentTarget.querySelector('textarea');
            if (target) {
              onSelectionChange?.(target.selectionStart, target.selectionEnd);
            }
          }}
          multiline
          minRows={8}
          fullWidth
          error={Boolean(error)}
          helperText={error}
          placeholder="Write your email..."
          className="rounded-xl"
        />
      ) : (
        <Box
          className="min-h-48 rounded-xl border border-surface-border bg-background px-4 py-3"
          aria-labelledby={id}
        >
          <Typography
            component="pre"
            variant="body2"
            className="whitespace-pre-wrap font-sans text-foreground"
          >
            {value.trim()
              ? renderMergeTagPreview(value)
              : 'Nothing to preview yet.'}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}
