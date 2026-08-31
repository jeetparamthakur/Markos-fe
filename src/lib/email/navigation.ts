import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import type { SvgIconComponent } from '@mui/icons-material';
import { getOrgSlugFromPathname, stripOrgPrefix } from '@/lib/org-path';

export interface EmailTab {
  label: string;
  href: string;
  icon: SvgIconComponent;
  description: string;
  requiredPermission?: string;
}

export const emailTabs: EmailTab[] = [
  {
    label: 'Campaigns',
    href: '/email/campaigns',
    icon: CampaignOutlinedIcon,
    description: 'Create, schedule, and manage outreach campaigns.',
  },
  {
    label: 'Inbox',
    href: '/email/inbox',
    icon: InboxOutlinedIcon,
    description: 'Unified reply inbox for campaign responses.',
  },
  {
    label: 'Lists',
    href: '/email/lists',
    icon: ListAltOutlinedIcon,
    description: 'Import contact lists or create manual lists with custom columns.',
  },
  {
    label: 'Analytics',
    href: '/email/analytics',
    icon: BarChartOutlinedIcon,
    description: 'Open rates, clicks, and deliverability trends.',
  },
  {
    label: 'Excluded',
    href: '/email/excluded',
    icon: BlockOutlinedIcon,
    description: 'Per-campaign exclusions and global bounce suppressions.',
  },
  {
    label: 'Email Configuration',
    href: '/email/settings',
    icon: TuneOutlinedIcon,
    description: 'Configure campaign types, brands, and regions for outreach.',
    requiredPermission: 'email-config:read',
  },
  {
    label: 'Mailboxes',
    href: '/email/mailboxes',
    icon: MailOutlineOutlinedIcon,
    description: 'Configure Brevo, Gmail, Outlook, and SMTP accounts used for sending campaigns.',
    requiredPermission: 'mailboxes:read',
  },
];

function toOrgRelativePath(pathname: string): string {
  const orgSlug = getOrgSlugFromPathname(pathname);
  return orgSlug ? stripOrgPrefix(pathname, orgSlug) : pathname;
}

export function getEmailTabByHref(pathname: string): EmailTab | undefined {
  const relativePath = toOrgRelativePath(pathname);

  if (relativePath.startsWith('/email/settings')) {
    return emailTabs.find((tab) => tab.href === '/email/settings');
  }

  return emailTabs.find((tab) => relativePath.startsWith(tab.href));
}

export function getEmailPageTitle(pathname: string): string | null {
  const relativePath = toOrgRelativePath(pathname);

  if (relativePath.startsWith('/email/settings')) {
    return 'Email Configuration';
  }

  if (relativePath === '/email/lists/new/manual') {
    return 'Create manual list';
  }

  const emailTab = getEmailTabByHref(pathname);
  return emailTab?.label ?? null;
}
