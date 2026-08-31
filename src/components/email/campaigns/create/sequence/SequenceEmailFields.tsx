'use client';

import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useRef, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import WizardFieldLabel from '@/components/email/campaigns/create/WizardFieldLabel';
import EmailBodyEditor from '@/components/email/campaigns/create/sequence/EmailBodyEditor';
import MergeTagBar from '@/components/email/campaigns/create/sequence/MergeTagBar';
import { insertAtCursor } from '@/lib/email/campaigns/merge-tags';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

interface SequenceEmailFieldsProps {
  subjectName: 'initialOutreach.subject' | `followUps.${number}.subject`;
  bodyName: 'initialOutreach.body' | `followUps.${number}.body`;
  subjectHtmlId: string;
  bodyHtmlId: string;
}

export default function SequenceEmailFields({
  subjectName,
  bodyName,
  subjectHtmlId,
  bodyHtmlId,
}: SequenceEmailFieldsProps) {
  const { control, setValue, getValues } =
    useFormContext<CampaignWizardFormValues>();
  const subjectRef = useRef<HTMLInputElement | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const [subjectSelection, setSubjectSelection] = useState({ start: 0, end: 0 });
  const [bodySelection, setBodySelection] = useState({ start: 0, end: 0 });

  function insertIntoField(
    fieldName: typeof subjectName | typeof bodyName,
    insertion: string,
    selection: { start: number; end: number },
    input: HTMLInputElement | HTMLTextAreaElement | null,
  ) {
    const currentValue = String(getValues(fieldName) ?? '');
    const { nextValue, nextCursor } = insertAtCursor(
      currentValue,
      insertion,
      selection.start,
      selection.end,
    );

    setValue(fieldName, nextValue, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });

    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(nextCursor, nextCursor);
    });
  }

  return (
    <Stack spacing={2.5}>
      <Stack spacing={1}>
        <WizardFieldLabel required htmlFor={subjectHtmlId}>
          Subject line
        </WizardFieldLabel>
        <Controller
          name={subjectName}
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              id={subjectHtmlId}
              inputRef={subjectRef}
              fullWidth
              placeholder="e.g. Quick question about {{company}}'s insurance ops"
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              onSelect={(event) => {
                const target = event.target as HTMLInputElement;
                setSubjectSelection({
                  start: target.selectionStart ?? 0,
                  end: target.selectionEnd ?? 0,
                });
              }}
              onKeyUp={(event) => {
                const target = event.target as HTMLInputElement;
                setSubjectSelection({
                  start: target.selectionStart ?? 0,
                  end: target.selectionEnd ?? 0,
                });
              }}
              className="rounded-xl"
            />
          )}
        />
        <MergeTagBar
          onInsert={(token) =>
            insertIntoField(subjectName, token, subjectSelection, subjectRef.current)
          }
        />
      </Stack>

      <Stack spacing={1}>
        <MergeTagBar
          onInsert={(token) =>
            insertIntoField(bodyName, token, bodySelection, bodyRef.current)
          }
        />
        <Controller
          name={bodyName}
          control={control}
          render={({ field, fieldState }) => (
            <EmailBodyEditor
              id={bodyHtmlId}
              value={field.value}
              onChange={field.onChange}
              onSelectionChange={(start, end) => setBodySelection({ start, end })}
              error={fieldState.error?.message}
              inputRef={bodyRef}
            />
          )}
        />
      </Stack>
    </Stack>
  );
}
