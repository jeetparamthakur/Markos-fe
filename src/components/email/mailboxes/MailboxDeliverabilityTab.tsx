'use client';

import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import FeatureDisabledState from '@/components/entitlements/FeatureDisabledState';
import MailboxDeliverabilityToggle from '@/components/email/mailboxes/MailboxDeliverabilityToggle';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxDeliverabilityTabProps {
  mailbox: SenderMailbox;
  isSaving: boolean;
  onUpdate: (input: { deliverabilityEnabled: boolean }) => Promise<void>;
}

export default function MailboxDeliverabilityTab({
  mailbox,
  isSaving,
  onUpdate,
}: MailboxDeliverabilityTabProps) {
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');

  if (!deliverabilityFeatureEnabled) {
    return <FeatureDisabledState module="email" featureLabel="Deliverability" />;
  }

  return (
    <Stack spacing={3}>
      <Card className="dashboard-panel rounded-2xl shadow-none">
        <CardContent className="p-5">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
              <MarkEmailReadOutlinedIcon className="mt-0.5 text-primary" />
              <Stack spacing={0.5}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1" className="font-bold">
                    Deliverability monitoring
                  </Typography>
                  <Chip
                    size="small"
                    label={mailbox.deliverabilityEnabled ? 'Enabled' : 'Disabled'}
                    color={mailbox.deliverabilityEnabled ? 'success' : 'default'}
                    className="font-medium"
                  />
                </Stack>
                <Typography variant="body2" color="text.secondary" className="max-w-xl">
                  Monitor inbox reputation and sending health for{' '}
                  <strong>{mailbox.email}</strong>. Disable this if you want to pause
                  deliverability checks for this sender.
                </Typography>
              </Stack>
            </Stack>

            <Box className="shrink-0 sm:min-w-[220px]">
              <MailboxDeliverabilityToggle
                mailbox={mailbox}
                disabled={isSaving}
                onChange={(enabled) => onUpdate({ deliverabilityEnabled: enabled })}
              />
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Card className="dashboard-panel rounded-2xl border-dashed shadow-none">
        <CardContent className="flex min-h-[240px] flex-col items-center justify-center p-8 text-center">
          <Box className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
            <InsightsOutlinedIcon className="text-primary" />
          </Box>
          <Typography variant="h6" className="mt-4 font-bold">
            Deliverability insights coming soon
          </Typography>
          <Typography variant="body2" color="text.secondary" className="mt-2 max-w-md">
            Reputation scores, bounce trends, and inbox placement details will appear here
            once deliverability monitoring is fully available for this mailbox.
          </Typography>
        </CardContent>
      </Card>
    </Stack>
  );
}
