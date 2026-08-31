'use client';

import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { useState } from 'react';
import { useLogout, useSession } from '@/hooks/useAuth';
import { useOrgPath } from '@/hooks/useOrgPath';

export default function ProfileMenu() {
  const { data: session } = useSession();
  const { logout, isLoading } = useLogout();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  function handleClose() {
    setAnchorEl(null);
  }

  async function handleLogout() {
    handleClose();
    await logout();
  }

  const profileHref = useOrgPath()('/settings/account');

  return (
    <>
      <IconButton
        aria-label="Open profile menu"
        aria-controls={open ? 'profile-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        className="theme-toggle rounded-xl p-0"
        size="small"
      >
        <Avatar
          sx={{
            width: 32,
            height: 32,
            fontSize: 14,
            bgcolor: 'primary.main',
          }}
        >
          {session?.email?.charAt(0).toUpperCase() ?? '?'}
        </Avatar>
      </IconButton>

      <Menu
        id="profile-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            className:
              'mt-2 min-w-[220px] rounded-2xl border border-surface bg-surface-flyout p-1 shadow-lg backdrop-blur-md',
          },
        }}
      >
        {session?.email ? (
          <Typography
            variant="caption"
            color="text.secondary"
            className="block px-3 pb-1 pt-2 font-medium"
          >
            {session.email}
          </Typography>
        ) : null}

        <MenuItem
          component={Link}
          href={profileHref}
          onClick={handleClose}
          className="rounded-xl"
          sx={{ gap: 1.25, py: 1, px: 1.5, borderRadius: '0.75rem' }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}>
            <PersonOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Profile" />
        </MenuItem>

        <MenuItem
          onClick={() => void handleLogout()}
          disabled={isLoading}
          className="rounded-xl"
          sx={{ gap: 1.25, py: 1, px: 1.5, borderRadius: '0.75rem' }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={isLoading ? 'Logging out…' : 'Logout'} />
        </MenuItem>
      </Menu>
    </>
  );
}
