import ContactsOutlinedIcon from '@mui/icons-material/ContactsOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import type { SvgIconComponent } from '@mui/icons-material';
import { crmTabs, getCrmPageTitle } from '@/lib/crm/navigation';
import { emailTabs, getEmailPageTitle } from '@/lib/email/navigation';
import { getWebsitePageTitle, websiteTabs } from '@/lib/website/navigation';
import { getEmailConfigCategoryFromPathname } from '@/lib/email/settings-navigation';
import { getSettingsPageTitle } from '@/lib/settings-navigation';
import { getOrgSlugFromPathname, stripOrgPrefix } from '@/lib/org-path';
import type { OrgFeatureKey, OrgModule } from '@/lib/org-entitlements/types';
import { getFeatureForNavHref } from '@/lib/org-entitlements/types';

export interface NavItem {
  label: string;
  href: string;
  icon: SvgIconComponent;
  children?: NavItem[];
  requiredPermission?: string;
  requiredAnyPermissions?: string[];
  orgModule?: OrgModule;
  orgFeature?: OrgFeatureKey;
}

export function hasNavPermission(
  item: Pick<NavItem, 'requiredPermission' | 'requiredAnyPermissions'>,
  permissions: string[],
  isSuperAdmin = false,
): boolean {
  if (isSuperAdmin) {
    return true;
  }

  if (item.requiredAnyPermissions && item.requiredAnyPermissions.length > 0) {
    return item.requiredAnyPermissions.some((permission) =>
      permissions.includes(permission),
    );
  }

  if (!item.requiredPermission) {
    return true;
  }

  return permissions.includes(item.requiredPermission);
}

export function hasOrgModule(
  item: Pick<NavItem, 'orgModule'>,
  enabledModules: OrgModule[] | undefined,
): boolean {
  if (!item.orgModule) {
    return true;
  }

  if (!enabledModules || enabledModules.length === 0) {
    return true;
  }

  return enabledModules.includes(item.orgModule);
}

export function hasOrgFeature(
  item: Pick<NavItem, 'orgFeature' | 'orgModule'>,
  enabledFeatures: Partial<Record<OrgFeatureKey, boolean>> | undefined,
  enabledModules: OrgModule[] | undefined,
): boolean {
  if (!item.orgFeature) {
    return true;
  }

  if (!enabledFeatures) {
    return false;
  }

  if (
    item.orgModule &&
    enabledModules &&
    enabledModules.length > 0 &&
    !enabledModules.includes(item.orgModule)
  ) {
    return false;
  }

  return Boolean(enabledFeatures[item.orgFeature]);
}

export function isOrgModuleEnabled(
  module: OrgModule,
  enabledModules: OrgModule[] | undefined,
): boolean {
  if (!enabledModules || enabledModules.length === 0) {
    return false;
  }

  return enabledModules.includes(module);
}

export function isActiveRoute(pathname: string, href: string, orgSlug: string): boolean {
  const relativePath = stripOrgPrefix(pathname, orgSlug);
  const targetPath = stripOrgPrefix(href, orgSlug);

  if (targetPath === '/') {
    return relativePath === '/';
  }

  return relativePath === targetPath || relativePath.startsWith(`${targetPath}/`);
}

export const workspaceNavItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/',
    icon: DashboardOutlinedIcon,
  },
  {
    label: 'Email',
    href: '/email',
    icon: EmailOutlinedIcon,
    orgModule: 'email',
    children: emailTabs.map((tab) => ({
      label: tab.label,
      href: tab.href,
      icon: tab.icon,
      requiredPermission: tab.requiredPermission,
      orgModule: 'email' as const,
      orgFeature: getFeatureForNavHref(tab.href),
    })),
  },
  {
    label: 'CRM',
    href: '/crm',
    icon: ContactsOutlinedIcon,
    orgModule: 'crm',
    children: crmTabs.map((tab) => ({
      label: tab.label,
      href: tab.href,
      icon: tab.icon,
      requiredPermission: tab.requiredPermission,
      requiredAnyPermissions: tab.requiredAnyPermissions,
      orgModule: 'crm' as const,
      orgFeature: getFeatureForNavHref(tab.href),
    })),
  },
  {
    label: 'Website',
    href: '/website',
    icon: LanguageOutlinedIcon,
    orgModule: 'website',
    children: websiteTabs.map((tab) => ({
      label: tab.label,
      href: tab.href,
      icon: tab.icon,
      requiredPermission: tab.requiredPermission,
      orgModule: 'website' as const,
      orgFeature: getFeatureForNavHref(tab.href),
    })),
  },
];

export const workspaceBottomNavItems: NavItem[] = [
  {
    label: 'Settings',
    href: '/settings',
    icon: SettingsOutlinedIcon,
    orgModule: 'settings',
  },
];

export function getPageTitle(pathname: string): string {
  const orgSlug = getOrgSlugFromPathname(pathname);
  const relativePath = orgSlug ? stripOrgPrefix(pathname, orgSlug) : pathname;

  const settingsTitle = getSettingsPageTitle(relativePath);
  if (settingsTitle) {
    return settingsTitle;
  }

  const emailConfigCategory = getEmailConfigCategoryFromPathname(pathname);
  if (emailConfigCategory) {
    return 'Email Configuration';
  }

  const emailTitle = getEmailPageTitle(pathname);
  if (emailTitle) {
    return emailTitle;
  }

  const crmTitle = getCrmPageTitle(pathname);
  if (crmTitle) {
    return crmTitle;
  }

  const websiteTitle = getWebsitePageTitle(pathname);
  if (websiteTitle) {
    return websiteTitle;
  }

  if (relativePath === '/') {
    return 'Dashboard';
  }

  return 'Workspace';
}
