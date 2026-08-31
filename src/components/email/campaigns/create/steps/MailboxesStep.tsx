'use client';

import Stack from '@mui/material/Stack';
import CampaignSummaryCard from '@/components/email/campaigns/create/CampaignSummaryCard';
import MailboxCapacitySummary from '@/components/email/campaigns/create/MailboxCapacitySummary';
import MailboxMultiPicker from '@/components/email/campaigns/create/MailboxMultiPicker';
import WizardFormSection from '@/components/email/campaigns/create/WizardFormSection';
import WizardStepIntro from '@/components/email/campaigns/create/WizardStepIntro';

export default function MailboxesStep() {
  return (
    <Stack spacing={4}>
      <WizardStepIntro
        title="Mailboxes"
        description="Choose sending mailboxes and confirm your campaign before scheduling."
      />

      <WizardFormSection title="Sending mailboxes">
        <Stack spacing={2.5}>
          <MailboxMultiPicker />
          <MailboxCapacitySummary />
        </Stack>
      </WizardFormSection>

      <WizardFormSection title="Review & launch" divided>
        <CampaignSummaryCard />
      </WizardFormSection>
    </Stack>
  );
}
