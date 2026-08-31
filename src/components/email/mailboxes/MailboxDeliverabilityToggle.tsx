'use client';

import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxDeliverabilityToggleProps {
  mailbox: SenderMailbox;
  disabled?: boolean;
  compact?: boolean;
  onChange: (enabled: boolean) => void | Promise<void>;
}

export default function MailboxDeliverabilityToggle({
  mailbox,
  disabled = false,
  compact = false,
  onChange,
}: MailboxDeliverabilityToggleProps) {
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');

  if (!deliverabilityFeatureEnabled) {
    return null;
  }

  return (
    <Stack
      direction="row"
      spacing={compact ? 0.75 : 1}
      sx={{ alignItems: 'center', justifyContent: 'space-between' }}
      className={compact ? 'min-w-0' : 'rounded-xl border border-surface-border px-3 py-2'}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }} className="min-w-0">
        {!compact ? (
          <MarkEmailReadOutlinedIcon fontSize="small" className="shrink-0 text-primary" />
        ) : null}
        <Typography
          variant={compact ? 'caption' : 'body2'}
          className={compact ? 'font-medium text-muted-foreground' : 'font-semibold'}
        >
          Deliverability
        </Typography>
      </Stack>
      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }} className="shrink-0">
        {disabled ? <CircularProgress size={16} aria-hidden /> : null}
        <FormControlLabel
          className="mx-0"
          control={
            <Switch
              size={compact ? 'small' : 'medium'}
              checked={mailbox.deliverabilityEnabled}
              onChange={(_event, checked) => void onChange(checked)}
              disabled={disabled}
              slotProps={{ input: { 'aria-label': 'Toggle deliverability monitoring' } }}
            />
          }
          label=""
          sx={{ mr: 0 }}
        />
      </Stack>
    </Stack>
  );
}
