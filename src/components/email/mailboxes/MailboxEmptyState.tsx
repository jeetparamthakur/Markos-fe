'use client';

import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MailboxProviderAvatar from '@/components/email/mailboxes/MailboxProviderAvatar';
import { MAILBOX_PROVIDER_OPTIONS } from '@/lib/email/mailbox-providers';

interface MailboxEmptyStateProps {
  onAdd: () => void;
}

const SETUP_STEPS = [
  'Connect Gmail, Outlook, Brevo, or custom SMTP',
  'Set your daily send limit and sender name',
  'Assign the mailbox to a campaign',
] as const;

export default function MailboxEmptyState({ onAdd }: MailboxEmptyStateProps) {
  return (
    <Box className="mailbox-empty-state p-8 md:p-10">
      <Stack spacing={4} className="mx-auto max-w-lg">
        <Stack spacing={2} className="text-center">
          <Box className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-primary-soft text-primary">
            <MailOutlineOutlinedIcon sx={{ fontSize: 32 }} />
          </Box>
          <Typography variant="h6" className="font-bold tracking-tight">
            Connect your first sender mailbox
          </Typography>
          <Typography variant="body2" color="text.secondary" className="text-pretty">
            Mailboxes are the accounts campaigns send from. Connect one to start outreach.
          </Typography>
        </Stack>

        <Stack spacing={1.5}>
          {SETUP_STEPS.map((step, index) => (
            <Stack key={step} direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
              <Box className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                {index + 1}
              </Box>
              <Typography variant="body2" color="text.secondary" className="pt-0.5">
                {step}
              </Typography>
            </Stack>
          ))}
        </Stack>

        <Stack spacing={1.5}>
          <Typography variant="caption" color="text.secondary" className="text-center font-semibold uppercase tracking-wide">
            Supported providers
          </Typography>
          <Stack direction="row" spacing={1.5} className="justify-center flex-wrap gap-y-2">
            {MAILBOX_PROVIDER_OPTIONS.map((provider) => (
              <Box
                key={provider.id}
                className="flex items-center gap-2 rounded-xl border border-surface-border bg-surface px-3 py-2"
              >
                <MailboxProviderAvatar provider={provider.id} size="sm" />
                <Typography variant="caption" className="font-semibold">
                  {provider.label}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Stack>

        <Button
          variant="contained"
          onClick={onAdd}
          className="mx-auto rounded-2xl px-6 shadow-primary-soft"
        >
          Add mailbox
        </Button>
      </Stack>
    </Box>
  );
}
