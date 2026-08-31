'use client';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import MoreHorizOutlinedIcon from '@mui/icons-material/MoreHorizOutlined';
import PauseCircleOutlineOutlinedIcon from '@mui/icons-material/PauseCircleOutlineOutlined';
import PlayCircleOutlineOutlinedIcon from '@mui/icons-material/PlayCircleOutlineOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import MailboxProviderAvatar from '@/components/email/mailboxes/MailboxProviderAvatar';
import MailboxStatusSummary from '@/components/email/mailboxes/MailboxStatusSummary';
import SettingsNavButton from '@/components/settings/SettingsNavButton';
import {
  formatRelativeTimestamp,
  getMailboxProviderOption,
} from '@/lib/email/mailbox-display';
import type { SenderMailbox } from '@/lib/email/mailbox-types';

interface MailboxDetailHeaderProps {
  mailbox: SenderMailbox | null;
  isLoading: boolean;
  isSaving: boolean;
  backHref: string;
  onDeactivate?: () => void;
  onReactivate?: () => void;
  onDelete?: () => void;
}

export default function MailboxDetailHeader({
  mailbox,
  isLoading,
  isSaving,
  backHref,
  onDeactivate,
  onReactivate,
  onDelete,
}: MailboxDetailHeaderProps) {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(menuAnchor);

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton width={160} height={40} className="rounded-2xl" />
        <Skeleton width="60%" height={40} />
        <Skeleton width="40%" height={24} />
      </Stack>
    );
  }

  if (!mailbox) {
    return null;
  }

  const isActive = mailbox.status === 'active';
  const providerOption = getMailboxProviderOption(mailbox.provider);

  return (
    <Stack spacing={2.5}>
      <SettingsNavButton href={backHref} label="Back to mailboxes" />

      <Box className="mailbox-detail-hero">
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2.5}
          sx={{ alignItems: { lg: 'flex-start' }, justifyContent: 'space-between' }}
        >
          <Stack direction="row" spacing={2} className="min-w-0 flex-1">
            <MailboxProviderAvatar provider={mailbox.provider} size="lg" />
            <Box className="min-w-0 flex-1">
              <Typography
                variant="h5"
                className="truncate font-bold tracking-tight"
                sx={{ letterSpacing: '-0.02em' }}
              >
                {mailbox.displayName}
              </Typography>
              <Typography variant="body2" color="text.secondary" className="mt-1 truncate">
                {mailbox.email}
              </Typography>
              <Typography variant="caption" color="text.secondary" className="mt-1 block">
                {providerOption.label} · From {mailbox.fromName}
                {mailbox.config.lastSyncedAt
                  ? ` · Synced ${formatRelativeTimestamp(mailbox.config.lastSyncedAt)}`
                  : ''}
              </Typography>
              <Box className="mt-3 max-w-xl">
                <MailboxStatusSummary mailbox={mailbox} />
              </Box>
            </Box>
          </Stack>

          <IconButton
            aria-label="More mailbox actions"
            aria-haspopup="true"
            aria-expanded={menuOpen ? 'true' : undefined}
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            className="shrink-0 rounded-xl border border-surface-border"
          >
            <MoreHorizOutlinedIcon />
          </IconButton>
        </Stack>
      </Box>

      <Menu
        anchorEl={menuAnchor}
        open={menuOpen}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { className: 'rounded-2xl mt-1' } }}
      >
        {isActive ? (
          <MenuItem
            disabled={isSaving}
            onClick={() => {
              setMenuAnchor(null);
              onDeactivate?.();
            }}
          >
            <PauseCircleOutlineOutlinedIcon fontSize="small" className="mr-2" />
            Deactivate mailbox
          </MenuItem>
        ) : (
          <MenuItem
            disabled={isSaving}
            onClick={() => {
              setMenuAnchor(null);
              onReactivate?.();
            }}
          >
            <PlayCircleOutlineOutlinedIcon fontSize="small" className="mr-2" />
            Reactivate mailbox
          </MenuItem>
        )}
        <MenuItem
          disabled={isSaving}
          onClick={() => {
            setMenuAnchor(null);
            onDelete?.();
          }}
          className="text-red-600"
        >
          <DeleteOutlineOutlinedIcon fontSize="small" className="mr-2" />
          Delete mailbox
        </MenuItem>
      </Menu>
    </Stack>
  );
}
