'use client';

import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import {
  type ClipboardEvent,
  type KeyboardEvent,
  useCallback,
  useRef,
} from 'react';

const SEGMENT_LENGTHS = [4, 4, 8] as const;
const APP_PASSWORD_LENGTH = SEGMENT_LENGTHS.reduce((sum, length) => sum + length, 0);

interface AppPasswordSegmentInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  label?: string;
  idPrefix?: string;
}

function normalizeAppPassword(value: string): string {
  return value.replace(/[\s-]/g, '').toLowerCase().slice(0, APP_PASSWORD_LENGTH);
}

function splitIntoSegments(value: string): string[] {
  const normalized = normalizeAppPassword(value);
  let cursor = 0;

  return SEGMENT_LENGTHS.map((length) => {
    const segment = normalized.slice(cursor, cursor + length);
    cursor += length;
    return segment;
  });
}

export default function AppPasswordSegmentInput({
  value,
  onChange,
  disabled = false,
  error = false,
  helperText,
  label = 'App password',
  idPrefix = 'app-password',
}: AppPasswordSegmentInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const segments = splitIntoSegments(value);
  const labelId = `${idPrefix}-label`;

  const focusInput = useCallback((index: number) => {
    const input = inputRefs.current[index];
    input?.focus();
    input?.select();
  }, []);

  const updateFromSegments = useCallback(
    (nextSegments: string[]) => {
      onChange(nextSegments.join('').slice(0, APP_PASSWORD_LENGTH));
    },
    [onChange],
  );

  function handleChange(index: number, nextValue: string) {
    const maxLength = SEGMENT_LENGTHS[index] ?? 4;
    const sanitized = nextValue.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const nextSegments = [...segments];

    if (sanitized.length > maxLength) {
      const overflow = sanitized.slice(maxLength);
      nextSegments[index] = sanitized.slice(0, maxLength);
      let cursor = index + 1;

      for (const char of overflow) {
        if (cursor >= SEGMENT_LENGTHS.length) {
          break;
        }

        const segmentMax = SEGMENT_LENGTHS[cursor] ?? 4;
        nextSegments[cursor] = `${nextSegments[cursor] ?? ''}${char}`.slice(
          0,
          segmentMax,
        );

        if ((nextSegments[cursor]?.length ?? 0) >= segmentMax) {
          cursor += 1;
        }
      }

      updateFromSegments(nextSegments);
      focusInput(Math.min(cursor, SEGMENT_LENGTHS.length - 1));
      return;
    }

    nextSegments[index] = sanitized;
    updateFromSegments(nextSegments);

    if (sanitized.length === maxLength && index < SEGMENT_LENGTHS.length - 1) {
      focusInput(index + 1);
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !segments[index] && index > 0) {
      focusInput(index - 1);
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusInput(index - 1);
    }

    if (event.key === 'ArrowRight' && index < SEGMENT_LENGTHS.length - 1) {
      event.preventDefault();
      focusInput(index + 1);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = normalizeAppPassword(event.clipboardData.getData('text'));

    if (!pasted) {
      return;
    }

    onChange(pasted);

    let remaining = pasted.length;
    let focusIndex = 0;

    for (let index = 0; index < SEGMENT_LENGTHS.length; index += 1) {
      const segmentLength = SEGMENT_LENGTHS[index] ?? 4;
      if (remaining <= segmentLength) {
        focusIndex = index;
        break;
      }
      remaining -= segmentLength;
      focusIndex = index;
    }

    focusInput(focusIndex);
  }

  return (
    <Box>
      <InputLabel
        id={labelId}
        shrink
        error={error}
        className="relative mb-2 block text-sm font-medium text-muted"
      >
        {label}
      </InputLabel>
      <Box
        className="app-password-segments"
        role="group"
        aria-labelledby={labelId}
      >
        {segments.map((segment, index) => {
          const segmentLength = SEGMENT_LENGTHS[index] ?? 4;
          const placeholder = 'x'.repeat(segmentLength);

          return (
            <Box
              key={index}
              component="input"
              ref={(element: HTMLInputElement | null) => {
                inputRefs.current[index] = element;
              }}
              id={`${idPrefix}-${index}`}
              inputMode="text"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={segmentLength}
              value={segment}
              disabled={disabled}
              placeholder={placeholder}
              aria-invalid={error || undefined}
              aria-label={`App password segment ${index + 1} of ${SEGMENT_LENGTHS.length}`}
              className={`app-password-segment app-password-segment-${segmentLength}${error ? ' app-password-segment-error' : ''}`}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={handlePaste}
              onFocus={(event) => event.currentTarget.select()}
            />
          );
        })}
      </Box>
      <Typography variant="caption" color="text.secondary" className="mt-2 block">
        Enter your 16-character app password as <strong>xxxx xxxx xxxxxxxxx</strong> — paste
        the full code or type each group.
      </Typography>
      {helperText ? (
        <FormHelperText error={error} className="mx-0 mt-1">
          {helperText}
        </FormHelperText>
      ) : null}
    </Box>
  );
}

export { APP_PASSWORD_LENGTH };
