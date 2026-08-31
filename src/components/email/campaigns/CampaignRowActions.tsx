'use client';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import MoreVertOutlinedIcon from '@mui/icons-material/MoreVertOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import PauseOutlinedIcon from '@mui/icons-material/PauseOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import StopOutlinedIcon from '@mui/icons-material/StopOutlined';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import PauseCampaignDialog from '@/components/email/campaigns/PauseCampaignDialog';
import { formatStatusLabel } from '@/lib/email/campaigns/detail-utils';
import {
  canPauseCampaign,
  canResumeCampaign,
  canStopCampaign,
  hasVisibleCampaignActions,
} from '@/lib/email/campaigns/campaign-action-utils';
import type { EmailCampaign } from '@/lib/email/campaigns/types';

interface CampaignRowActionsProps {
  campaign: EmailCampaign;
  isUpdating?: boolean;
  isDeleting?: boolean;
  onOpen: (campaign: EmailCampaign) => void;
  onPause: (campaignId: string, name: string, pausedUntil: string) => void;
  onStop: (campaignId: string, name: string) => void;
  onResume: (campaignId: string, name: string) => void;
  onDeleteDraft?: (campaignId: string, name: string) => void;
}

export default function CampaignRowActions({
  campaign,
  isUpdating = false,
  isDeleting = false,
  onOpen,
  onPause,
  onStop,
  onResume,
  onDeleteDraft,
}: CampaignRowActionsProps) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [stopOpen, setStopOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const menuOpen = Boolean(menuAnchor);
  const isDraft = campaign.status === 'draft';
  const showPause = canPauseCampaign(campaign.status);
  const showStop = canStopCampaign(campaign.status);
  const showResume = canResumeCampaign(campaign.status);
  const hasLifecycleActions = hasVisibleCampaignActions(campaign.status);
  const isBusy = isUpdating || isDeleting;

  function closeMenu() {
    setMenuAnchor(null);
  }

  return (
    <>
      <Stack
        direction="row"
        spacing={0.5}
        sx={{
          minWidth: 120,
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          alignItems: 'center',
          rowGap: 0.5,
        }}
      >
        {showPause ? (
          <Button
            variant="outlined"
            size="small"
            disabled={isBusy}
            sx={{ color: 'text.primary', borderColor: 'divider' }}
            className="rounded-lg normal-case"
            onClick={(event) => {
              event.stopPropagation();
              setPauseOpen(true);
            }}
          >
            Pause
          </Button>
        ) : null}
        {showResume ? (
          <Button
            variant="contained"
            color="success"
            size="small"
            disabled={isBusy}
            className="rounded-lg normal-case"
            onClick={(event) => {
              event.stopPropagation();
              setResumeOpen(true);
            }}
          >
            Resume
          </Button>
        ) : null}
        {showStop ? (
          <Button
            variant="outlined"
            color="warning"
            size="small"
            disabled={isBusy}
            className="rounded-lg normal-case"
            onClick={(event) => {
              event.stopPropagation();
              setStopOpen(true);
            }}
          >
            Stop
          </Button>
        ) : null}

        <IconButton
          size="small"
          aria-label={`Actions for ${campaign.name}`}
          disabled={isBusy}
          onClick={(event) => {
            event.stopPropagation();
            setMenuAnchor(event.currentTarget);
          }}
        >
          <MoreVertOutlinedIcon fontSize="small" />
        </IconButton>
      </Stack>

      <Menu
        anchorEl={menuAnchor}
        open={menuOpen}
        onClose={closeMenu}
        onClick={(event) => event.stopPropagation()}
      >
        <MenuItem
          onClick={() => {
            closeMenu();
            onOpen(campaign);
          }}
        >
          <ListItemIcon>
            <OpenInNewOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Open campaign</ListItemText>
        </MenuItem>

        {showPause ? (
          <MenuItem
            onClick={() => {
              closeMenu();
              setPauseOpen(true);
            }}
          >
            <ListItemIcon>
              <PauseOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Pause campaign</ListItemText>
          </MenuItem>
        ) : null}

        {showResume ? (
          <MenuItem
            onClick={() => {
              closeMenu();
              setResumeOpen(true);
            }}
          >
            <ListItemIcon>
              <PlayArrowOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Resume campaign</ListItemText>
          </MenuItem>
        ) : null}

        {showStop ? (
          <MenuItem
            onClick={() => {
              closeMenu();
              setStopOpen(true);
            }}
          >
            <ListItemIcon>
              <StopOutlinedIcon fontSize="small" color="warning" />
            </ListItemIcon>
            <ListItemText>Stop campaign</ListItemText>
          </MenuItem>
        ) : null}

        {isDraft && onDeleteDraft ? (
          <MenuItem
            onClick={() => {
              closeMenu();
              setDeleteOpen(true);
            }}
          >
            <ListItemIcon>
              <DeleteOutlineOutlinedIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Delete draft</ListItemText>
          </MenuItem>
        ) : null}

        {!hasLifecycleActions && !isDraft ? (
          <MenuItem disabled>
            <ListItemText
              secondary="Available once a campaign is scheduled or sending."
            >
              {formatStatusLabel(campaign.status)} — no pause/stop
            </ListItemText>
          </MenuItem>
        ) : null}
      </Menu>

      <PauseCampaignDialog
        open={pauseOpen}
        campaignName={campaign.name}
        isSubmitting={isUpdating}
        onClose={() => setPauseOpen(false)}
        onConfirm={(pausedUntil) => {
          onPause(campaign.id, campaign.name, pausedUntil);
          setPauseOpen(false);
        }}
      />

      <ConfirmDialog
        open={resumeOpen}
        title="Resume campaign"
        description={
          <>
            Resume <strong>{campaign.name}</strong> now? Sending will continue from
            where it left off.
          </>
        }
        confirmLabel="Resume"
        isLoading={isUpdating}
        onClose={() => setResumeOpen(false)}
        onConfirm={() => {
          onResume(campaign.id, campaign.name);
          setResumeOpen(false);
        }}
      />

      <ConfirmDialog
        open={stopOpen}
        title="Stop campaign"
        description={
          <>
            Stop <strong>{campaign.name}</strong> permanently? No further emails will
            be sent from this campaign.
          </>
        }
        variant="warning"
        confirmLabel="Stop"
        isLoading={isUpdating}
        onClose={() => setStopOpen(false)}
        onConfirm={() => {
          onStop(campaign.id, campaign.name);
          setStopOpen(false);
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete draft"
        description={
          <>
            Delete <strong>{campaign.name}</strong> permanently? This action
            cannot be undone.
          </>
        }
        variant="warning"
        confirmLabel="Delete draft"
        isLoading={isDeleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          onDeleteDraft?.(campaign.id, campaign.name);
          setDeleteOpen(false);
        }}
      />
    </>
  );
}
