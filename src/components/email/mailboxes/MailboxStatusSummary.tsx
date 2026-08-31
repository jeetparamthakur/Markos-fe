'use client';

import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useOrgFeature } from '@/hooks/useOrgFeature';
import {
  getMailboxAttentionReason,
  getMailboxStatusLine,
  getSyncStatusDotClass,
} from '@/lib/email/mailbox-display';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxStatusSummaryProps {
  mailbox: SenderMailbox;
  showFeatures?: boolean;
}

export default function MailboxStatusSummary({
  mailbox,
  showFeatures = true,
}: MailboxStatusSummaryProps) {
  const deliverabilityFeatureEnabled = useOrgFeature('email.deliverability');
  const attentionReason = getMailboxAttentionReason(mailbox);

  return (
    <Stack spacing={0.5}>
      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }} className="flex-wrap gap-y-1">
        <span
          className={getSyncStatusDotClass(mailbox.config.syncStatus)}
          aria-hidden
        />
        <Typography variant="body2" color="text.secondary" className="font-medium">
          {getMailboxStatusLine(mailbox)}
        </Typography>
        {showFeatures && mailbox.warmupEnabled ? (
          <Tooltip title="Warmup enabled">
            <LocalFireDepartmentOutlinedIcon
              fontSize="inherit"
              className="text-orange-500"
              aria-label="Warmup enabled"
            />
          </Tooltip>
        ) : null}
        {showFeatures && deliverabilityFeatureEnabled && mailbox.deliverabilityEnabled ? (
          <Tooltip title="Deliverability enabled">
            <MarkEmailReadOutlinedIcon
              fontSize="inherit"
              className="text-primary"
              aria-label="Deliverability enabled"
            />
          </Tooltip>
        ) : null}
      </Stack>
      {attentionReason ? (
        <Typography variant="caption" className="font-medium text-amber-700 dark:text-amber-400">
          {attentionReason}
        </Typography>
      ) : null}
    </Stack>
  );
}
