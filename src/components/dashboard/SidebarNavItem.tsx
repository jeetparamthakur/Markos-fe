'use client';

import Box from '@mui/material/Box';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavItem } from '@/lib/workspace-navigation';

interface SidebarNavItemProps {
  item: NavItem;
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

export default function SidebarNavItem({
  item,
  isExpanded,
  onNavigate,
  orgSlug,
}: SidebarNavItemProps) {
  const pathname = usePathname();
  const active =
    pathname === item.href ||
    (item.href !== `/${orgSlug}` && pathname.startsWith(`${item.href}/`));
  const Icon = item.icon;

  const button = (
    <ListItemButton
      component={Link}
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      aria-label={item.label}
      className={`sidebar-nav-item group relative mx-2 mb-1.5 overflow-hidden rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        active ? 'sidebar-nav-item-active' : 'border border-transparent hover:bg-surface-muted'
      } ${isExpanded ? 'justify-start px-2.5 py-2' : 'justify-center px-0 py-2'}`}
      sx={{ minHeight: 48, borderRadius: '1rem' }}
    >
      <ListItemIcon
        className="min-w-0 justify-center"
        sx={{ mr: isExpanded ? 1.25 : 0 }}
      >
        <Box
          className={`sidebar-nav-icon flex h-10 w-10 items-center justify-center rounded-2xl transition-all duration-200 ${
            active
              ? 'sidebar-nav-icon-active'
              : 'sidebar-nav-icon-idle group-hover:bg-primary-soft group-hover:text-primary'
          }`}
        >
          <Icon sx={{ fontSize: 20 }} />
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
            className: `truncate font-semibold ${active ? 'text-primary' : ''}`,
          },
        }}
        sx={{ m: 0 }}
      />
    </ListItemButton>
  );

  if (isExpanded) {
    return button;
  }

  return (
    <Tooltip
      title={<TooltipContent label={item.label} />}
      placement="right"
      arrow
      enterDelay={120}
      enterNextDelay={120}
      slotProps={{
        tooltip: {
          className: 'sidebar-tooltip',
        },
        arrow: {
          className: 'sidebar-tooltip-arrow',
        },
      }}
    >
      <Box component="span" className="block w-full">
        {button}
      </Box>
    </Tooltip>
  );
}
