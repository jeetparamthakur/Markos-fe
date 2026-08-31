'use client';

import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';
import type { NavItem } from '@/lib/workspace-navigation';
import { isActiveRoute } from '@/lib/workspace-navigation';

interface SidebarExpandableNavItemProps {
  item: NavItem & { children: NavItem[] };
  isExpanded: boolean;
  onNavigate?: () => void;
  orgSlug: string;
}

function TooltipContent({ label }: { label: string }) {
  return (
    <Typography variant="body2" className="py-0.5 font-semibold leading-tight">
      {label}
    </Typography>
  );
}

export default function SidebarExpandableNavItem({
  item,
  isExpanded,
  onNavigate,
  orgSlug,
}: SidebarExpandableNavItemProps) {
  const pathname = usePathname();
  const children = item.children;
  const isParentActive =
    isActiveRoute(pathname, item.href, orgSlug) ||
    children.some((child) => isActiveRoute(pathname, child.href, orgSlug));

  const [userPreference, setUserPreference] = useState<'open' | 'closed' | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const isOpen = userPreference ? userPreference === 'open' : isParentActive;

  const ParentIcon = item.icon;

  const handleParentClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (isExpanded) {
        const currentlyOpen = userPreference ? userPreference === 'open' : isParentActive;
        setUserPreference(currentlyOpen ? 'closed' : 'open');
        return;
      }

      setMenuAnchor(event.currentTarget);
    },
    [isExpanded, isParentActive, userPreference],
  );

  const handleMenuClose = useCallback(() => {
    setMenuAnchor(null);
  }, []);

  const handleChildNavigate = useCallback(() => {
    handleMenuClose();
    onNavigate?.();
  }, [handleMenuClose, onNavigate]);

  const parentButton = (
    <ListItemButton
      onClick={handleParentClick}
      aria-expanded={isExpanded ? isOpen : undefined}
      aria-label={item.label}
      className={`sidebar-nav-item group relative mx-2 mb-1.5 overflow-hidden rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        isParentActive
          ? 'sidebar-nav-item-active'
          : 'border border-transparent hover:bg-surface-muted'
      } ${isExpanded ? 'justify-start px-2.5 py-2' : 'justify-center px-0 py-2'}`}
      sx={{ minHeight: 48, borderRadius: '1rem' }}
    >
      <ListItemIcon
        className="min-w-0 justify-center"
        sx={{ mr: isExpanded ? 1.25 : 0 }}
      >
        <Box
          className={`sidebar-nav-icon flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-200 ${
            isParentActive
              ? 'sidebar-nav-icon-active'
              : 'sidebar-nav-icon-idle group-hover:bg-primary-soft group-hover:text-primary'
          }`}
        >
          <ParentIcon sx={{ fontSize: 20 }} />
        </Box>
      </ListItemIcon>

      <ListItemText
        primary={item.label}
        slotProps={{
          root: {
            className: `min-w-0 overflow-hidden transition-all duration-300 ease-out ${
              isExpanded
                ? 'w-auto translate-x-0 opacity-100'
                : 'w-0 -translate-x-2 opacity-0'
            }`,
          },
          primary: {
            variant: 'body2',
            className: `truncate font-semibold ${isParentActive ? 'text-primary' : ''}`,
          },
        }}
        sx={{ m: 0 }}
      />

      {isExpanded ? (
        <Box
          className={`shrink-0 transition-all duration-300 ease-out ${
            isExpanded ? 'opacity-100' : 'w-0 opacity-0'
          }`}
          sx={{ color: isParentActive ? 'primary.main' : 'text.secondary' }}
        >
          {isOpen ? (
            <ExpandLessRoundedIcon sx={{ fontSize: 18 }} />
          ) : (
            <ExpandMoreRoundedIcon sx={{ fontSize: 18 }} />
          )}
        </Box>
      ) : null}
    </ListItemButton>
  );

  const submenu = isExpanded ? (
    <Collapse in={isOpen} timeout="auto" unmountOnExit>
      <List disablePadding className="sidebar-nav-submenu mb-1">
        {children.map((child) => {
          const childActive = isActiveRoute(pathname, child.href, orgSlug);
          const ChildIcon = child.icon;

          return (
            <ListItemButton
              key={child.href}
              component={Link}
              href={child.href}
              onClick={onNavigate}
              aria-current={childActive ? 'page' : undefined}
              aria-label={child.label}
              className={`sidebar-nav-subitem group relative mx-2 mb-0.5 overflow-hidden rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                childActive
                  ? 'sidebar-nav-subitem-active'
                  : 'border border-transparent hover:bg-surface-muted'
              }`}
              sx={{
                minHeight: 40,
                borderRadius: '0.75rem',
                pl: 2.5,
                pr: 2,
                py: 0.75,
              }}
            >
              <ListItemIcon className="min-w-0 justify-center" sx={{ mr: 1 }}>
                <Box
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200 ${
                    childActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-muted group-hover:text-primary'
                  }`}
                >
                  <ChildIcon sx={{ fontSize: 16 }} />
                </Box>
              </ListItemIcon>

              <ListItemText
                primary={child.label}
                slotProps={{
                  primary: {
                    variant: 'body2',
                    className: `truncate text-sm font-medium ${childActive ? 'text-primary' : ''}`,
                  },
                }}
                sx={{ m: 0 }}
              />
            </ListItemButton>
          );
        })}
      </List>
    </Collapse>
  ) : null;

  const collapsedMenu = (
    <Menu
      anchorEl={menuAnchor}
      open={Boolean(menuAnchor)}
      onClose={handleMenuClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{
        paper: {
          className: 'sidebar-flyout-menu mt-0 min-w-[200px] rounded-2xl border border-surface bg-surface-flyout p-1 shadow-lg backdrop-blur-md',
        },
      }}
    >
      <Typography
        variant="overline"
        className="block px-3 pb-1 pt-2 font-semibold tracking-wider text-text-muted"
      >
        {item.label}
      </Typography>
      {children.map((child) => {
        const childActive = isActiveRoute(pathname, child.href, orgSlug);
        const ChildIcon = child.icon;

        return (
          <MenuItem
            key={child.href}
            component={Link}
            href={child.href}
            onClick={handleChildNavigate}
            selected={childActive}
            className={`sidebar-flyout-item rounded-xl ${childActive ? 'text-primary' : ''}`}
            sx={{ gap: 1.25, py: 1, px: 1.5, borderRadius: '0.75rem' }}
          >
            <ChildIcon sx={{ fontSize: 18 }} />
            <Typography variant="body2" className="font-medium">
              {child.label}
            </Typography>
          </MenuItem>
        );
      })}
    </Menu>
  );

  if (isExpanded) {
    return (
      <Box>
        {parentButton}
        {submenu}
      </Box>
    );
  }

  return (
    <Box>
      <Tooltip
        title={<TooltipContent label={item.label} />}
        placement="right"
        arrow
        enterDelay={120}
        enterNextDelay={120}
        slotProps={{
          tooltip: { className: 'sidebar-tooltip' },
          arrow: { className: 'sidebar-tooltip-arrow' },
        }}
      >
        <Box component="span" className="block w-full">
          {parentButton}
        </Box>
      </Tooltip>
      {collapsedMenu}
    </Box>
  );
}
