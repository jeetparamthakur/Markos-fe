'use client';

import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from '@/hooks/useAuth';
import { useImpersonation } from '@/contexts/impersonation';
import { useOrgPath } from '@/hooks/useOrgPath';
import { isPlatformOwnerInPlatformContext } from '@/lib/api/types/auth.types';
import {
  hasNavPermission,
  hasOrgFeature,
  hasOrgModule,
  isActiveRoute,
  workspaceBottomNavItems,
  workspaceNavItems,
} from '@/lib/workspace-navigation';
import { getOrgSlugFromPathname, orgPath } from '@/lib/org-path';
import SidebarBrand from './SidebarBrand';
import SidebarFooter from './SidebarFooter';
import SidebarExpandableNavItem from './SidebarExpandableNavItem';
import SidebarNavItem from './SidebarNavItem';

export const SIDEBAR_COLLAPSED_WIDTH = 72;
export const SIDEBAR_EXPANDED_WIDTH = 260;
const COLLAPSE_DELAY_MS = 180;

interface SidebarContentProps {
  isExpanded: boolean;
  onNavigate?: () => void;
  showMobileClose?: boolean;
  onMobileClose?: () => void;
}

function SidebarContent({
  isExpanded,
  onNavigate,
  showMobileClose = false,
  onMobileClose,
}: SidebarContentProps) {
  const pathname = usePathname();
  const orgSlug = getOrgSlugFromPathname(pathname) ?? '';
  const toOrgPath = useOrgPath();
  const { data: session } = useSession();
  const { isImpersonating } = useImpersonation();

  const enabledModules = session?.organization?.enabledModules;
  const enabledFeatures = session?.organization?.enabledFeatures;
  const bypassNavPermissions = isPlatformOwnerInPlatformContext(
    session,
    isImpersonating,
  );

  const navItems = useMemo(
    () =>
      workspaceNavItems
        .filter((item) => hasOrgModule(item, enabledModules))
        .filter((item) =>
          hasNavPermission(item, session?.permissions ?? [], bypassNavPermissions),
        )
        .map((item) => {
          const children = item.children
            ?.filter((child) =>
              hasOrgFeature(child, enabledFeatures, enabledModules),
            )
            ?.filter((child) =>
              hasNavPermission(child, session?.permissions ?? [], bypassNavPermissions),
            )
            .map((child) => ({
              ...child,
              href: toOrgPath(child.href),
            }));

          return {
            ...item,
            href: toOrgPath(item.href === '/' ? '' : item.href),
            children,
          };
        })
        .filter((item) => !item.children || item.children.length > 0),
    [bypassNavPermissions, enabledFeatures, enabledModules, session?.permissions, toOrgPath],
  );

  const bottomNavItems = useMemo(
    () =>
      workspaceBottomNavItems
        .filter((item) => hasOrgModule(item, enabledModules))
        .filter((item) =>
          hasOrgFeature(item, enabledFeatures, enabledModules),
        )
        .map((item) => ({
          ...item,
          href: toOrgPath(item.href),
        })),
    [enabledFeatures, enabledModules, toOrgPath],
  );

  return (
    <Box className="relative flex h-full flex-col">
      {showMobileClose ? (
        <IconButton
          aria-label="Close navigation menu"
          onClick={onMobileClose}
          className="theme-toggle absolute right-3 top-3 z-10 rounded-xl"
          size="small"
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      ) : null}

      <SidebarBrand isExpanded={isExpanded} orgSlug={orgSlug} />

      <Box className="relative z-[1] flex flex-1 flex-col px-1 pt-2">
        <List disablePadding>
          {navItems.map((item) =>
            item.children?.length ? (
              <SidebarExpandableNavItem
                key={item.href}
                item={{ ...item, children: item.children }}
                isExpanded={isExpanded}
                onNavigate={onNavigate}
                orgSlug={orgSlug}
              />
            ) : (
              <SidebarNavItem
                key={item.href}
                item={item}
                isExpanded={isExpanded}
                onNavigate={onNavigate}
                orgSlug={orgSlug}
              />
            ),
          )}
        </List>

        <Box className="mt-auto">
          <List disablePadding>
            {bottomNavItems.map((item) => (
              <SidebarNavItem
                key={item.href}
                item={item}
                isExpanded={isExpanded}
                onNavigate={onNavigate}
                orgSlug={orgSlug}
              />
            ))}
          </List>
        </Box>
      </Box>

      <Box className="relative z-[1]">
        <SidebarFooter isExpanded={isExpanded} />
      </Box>
    </Box>
  );
}

interface DashboardSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
  onWidthChange?: (width: number) => void;
}

export default function DashboardSidebar({
  mobileOpen,
  onMobileClose,
  onWidthChange,
}: DashboardSidebarProps) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [isHovered, setIsHovered] = useState(false);
  const collapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isExpanded = isDesktop ? isHovered : mobileOpen;
  const sidebarWidth = isExpanded ? SIDEBAR_EXPANDED_WIDTH : SIDEBAR_COLLAPSED_WIDTH;

  const clearCollapseTimer = useCallback(() => {
    if (collapseTimerRef.current) {
      clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (!isDesktop) {
      return;
    }

    clearCollapseTimer();
    setIsHovered(true);
  }, [clearCollapseTimer, isDesktop]);

  const handleMouseLeave = useCallback(() => {
    if (!isDesktop) {
      return;
    }

    clearCollapseTimer();
    collapseTimerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, COLLAPSE_DELAY_MS);
  }, [clearCollapseTimer, isDesktop]);

  useEffect(() => {
    return () => {
      clearCollapseTimer();
    };
  }, [clearCollapseTimer]);

  useEffect(() => {
    onWidthChange?.(isDesktop ? sidebarWidth : 0);
  }, [isDesktop, onWidthChange, sidebarWidth]);

  return (
    <>
      <Box
        component="aside"
        aria-expanded={isExpanded}
        aria-label="Main navigation"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`sidebar-shell sidebar-transition hidden h-full shrink-0 overflow-hidden md:block ${
          isExpanded ? 'sidebar-expanded-shadow z-20' : 'z-10'
        }`}
        sx={{ width: sidebarWidth }}
      >
        <SidebarContent isExpanded={isExpanded} />
      </Box>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        className="md:hidden"
        sx={{
          '& .MuiDrawer-paper': {
            width: SIDEBAR_EXPANDED_WIDTH,
            boxSizing: 'border-box',
            background: 'transparent',
            border: 'none',
            boxShadow: 'none',
          },
        }}
      >
        <Box className="sidebar-shell sidebar-mobile-drawer h-full">
          <SidebarContent
            isExpanded
            onNavigate={onMobileClose}
            showMobileClose
            onMobileClose={onMobileClose}
          />
        </Box>
      </Drawer>
    </>
  );
}

// Re-export for SidebarNavItem
export { isActiveRoute, orgPath };
