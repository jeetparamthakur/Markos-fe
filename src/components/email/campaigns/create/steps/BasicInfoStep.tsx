'use client';

import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import WizardFieldLabel from '@/components/email/campaigns/create/WizardFieldLabel';
import WizardFormSection from '@/components/email/campaigns/create/WizardFormSection';
import WizardStepIntro from '@/components/email/campaigns/create/WizardStepIntro';
import CampaignAdvancedFieldsDrawer, {
  countFilledAdvancedFields,
} from '@/components/email/campaigns/shared/CampaignAdvancedFieldsDrawer';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

export default function BasicInfoStep() {
  const { control, watch } = useFormContext<CampaignWizardFormValues>();
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const type = watch('type') ?? '';
  const brand = watch('brand') ?? '';
  const region = watch('region') ?? '';
  const customFieldValues = watch('customFieldValues') ?? {};
  const filledCount = countFilledAdvancedFields({
    type,
    brand,
    region,
    customFieldValues,
  });

  return (
    <Stack spacing={4}>
      <WizardStepIntro
        title="Basic Info"
        description="Name your campaign and set optional metadata."
      />

      <WizardFormSection title="Campaign details">
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12 }}>
            <WizardFieldLabel required htmlFor="name">
              Campaign name
            </WizardFieldLabel>
            <Controller
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  id="name"
                  fullWidth
                  autoComplete="off"
                  placeholder="e.g. InsureOps India Brokers Q3"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  className="rounded-xl"
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <WizardFieldLabel
              htmlFor="goal"
              hint="Optional — helps your team remember the campaign's purpose."
            >
              Goal
            </WizardFieldLabel>
            <Controller
              name="goal"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="goal"
                  multiline
                  minRows={3}
                  fullWidth
                  placeholder="What is this campaign trying to achieve?"
                  className="rounded-xl"
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ alignItems: { sm: 'center' } }}
            >
              <Button
                variant="outlined"
                startIcon={<TuneOutlinedIcon />}
                onClick={() => setAdvancedOpen(true)}
                className="w-fit rounded-xl normal-case"
              >
                Advanced options
              </Button>
              <Typography variant="body2" color="text.secondary">
                Optional campaign metadata
              </Typography>
              {filledCount > 0 ? (
                <Chip
                  label={`${filledCount} field${filledCount === 1 ? '' : 's'} set`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  className="rounded-lg"
                />
              ) : null}
            </Stack>
          </Grid>
        </Grid>
      </WizardFormSection>

      <CampaignAdvancedFieldsDrawer
        mode="wizard"
        open={advancedOpen}
        onClose={() => setAdvancedOpen(false)}
      />
    </Stack>
  );
}
