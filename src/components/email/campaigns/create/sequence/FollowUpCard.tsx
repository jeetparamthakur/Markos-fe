'use client';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useFormContext } from 'react-hook-form';
import FollowUpTimingFields from '@/components/email/campaigns/shared/FollowUpTimingFields';
import SequenceEmailFields from '@/components/email/campaigns/create/sequence/SequenceEmailFields';
import WizardFormSection from '@/components/email/campaigns/create/WizardFormSection';
import { getTodayDateInputValue } from '@/lib/email/campaigns/schedule-utils';
import type { CampaignWizardFormValues } from '@/lib/schemas/campaign-wizard';

interface FollowUpCardProps {
  index: number;
  stepNumber: number;
  onRemove: () => void;
  divided?: boolean;
}

export default function FollowUpCard({
  index,
  stepNumber,
  onRemove,
  divided = false,
}: FollowUpCardProps) {
  const { control, watch } = useFormContext<CampaignWizardFormValues>();
  const launchDate = watch('launchDate');
  const subjectHtmlId = `follow-up-${index}-subject`;
  const bodyHtmlId = `follow-up-${index}-body`;

  return (
    <WizardFormSection
      title={`Step ${stepNumber} — Follow-up ${index + 1}`}
      divided={divided}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <FollowUpTimingFields
          control={control}
          delayModeName={`followUps.${index}.delayMode`}
          delayDaysName={`followUps.${index}.delayDays`}
          scheduledDateName={`followUps.${index}.scheduledDate`}
          minDate={launchDate || getTodayDateInputValue()}
        />

        <Button
          variant="outlined"
          color="error"
          size="small"
          startIcon={<DeleteOutlineOutlinedIcon />}
          onClick={onRemove}
          className="w-fit rounded-xl self-start sm:self-auto"
        >
          Remove
        </Button>
      </Stack>

      <SequenceEmailFields
        subjectName={`followUps.${index}.subject`}
        bodyName={`followUps.${index}.body`}
        subjectHtmlId={subjectHtmlId}
        bodyHtmlId={bodyHtmlId}
      />
    </WizardFormSection>
  );
}
