'use client';

import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import ToggleButton from '@mui/material/ToggleButton';
import { Controller, useFormContext } from 'react-hook-form';
import WizardFieldLabel from '@/components/email/campaigns/create/WizardFieldLabel';
import { WEEKDAY_OPTIONS } from '@/lib/email/campaigns/schedule-utils';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

export default function ActiveWeekdaysPicker() {
  const { control } = useFormContext<CampaignWizardFormValues>();

  return (
    <>
      <WizardFieldLabel required>Active Send Days</WizardFieldLabel>
      <Controller
        name="activeWeekdays"
        control={control}
        render={({ field, fieldState }) => (
          <Box>
            <Box className="flex flex-wrap gap-1" role="group" aria-label="Active send days">
              {WEEKDAY_OPTIONS.map((option) => {
                const selected = field.value.includes(option.value);

                return (
                  <ToggleButton
                    key={option.value}
                    value={option.value}
                    selected={selected}
                    aria-label={option.label}
                    className="min-w-12 rounded-xl px-3"
                    onChange={() => {
                      const nextValue = selected
                        ? field.value.filter((day) => day !== option.value)
                        : [...field.value, option.value];

                      if (nextValue.length === 0) {
                        return;
                      }

                      field.onChange(
                        [...nextValue].sort((left, right) => left - right),
                      );
                    }}
                  >
                    {option.label}
                  </ToggleButton>
                );
              })}
            </Box>
            <FormHelperText error={Boolean(fieldState.error)}>
              {fieldState.error?.message ??
                'Emails only send on selected days. Unselected days are skipped.'}
            </FormHelperText>
          </Box>
        )}
      />
    </>
  );
}
