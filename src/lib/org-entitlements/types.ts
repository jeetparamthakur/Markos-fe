export const ORG_MODULES = ['email', 'crm', 'website', 'settings'] as const;

export type OrgModule = (typeof ORG_MODULES)[number];

export type OrgLimitKey =
  | 'email.mailboxes'
  | 'email.campaigns'
  | 'crm.prospects'
  | 'crm.companies'
  | 'website.projects'
  | 'settings.members';

export type OrgLimitValue = number | null;

export type OrgLimitsMap = Partial<Record<OrgLimitKey, OrgLimitValue>>;

export interface OrgLimitUsage {
  effective: number | null;
  used: number;
  platformCap: number | null;
  orgLimit: number | null;
}

export type OrgFeatureKind = 'area' | 'capability';

interface OrgFeatureDefinitionBase {
  module: OrgModule;
  label: string;
  description: string;
  defaultEnabled: boolean;
}

export interface OrgAreaFeatureDefinition extends OrgFeatureDefinitionBase {
  kind: 'area';
  navHref: string;
}

export interface OrgCapabilityFeatureDefinition extends OrgFeatureDefinitionBase {
  kind: 'capability';
}

export type OrgFeatureDefinition =
  | OrgAreaFeatureDefinition
  | OrgCapabilityFeatureDefinition;

export const ORG_FEATURE_DEFINITIONS = {
  // Email areas
  'email.area.campaigns': {
    module: 'email',
    label: 'Campaigns',
    description: 'Create, schedule, and manage outreach campaigns.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/email/campaigns',
  },
  'email.area.inbox': {
    module: 'email',
    label: 'Inbox',
    description: 'Unified reply inbox for campaign responses.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/email/inbox',
  },
  'email.area.lists': {
    module: 'email',
    label: 'Lists',
    description: 'Import contact lists or create manual lists.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/email/lists',
  },
  'email.area.analytics': {
    module: 'email',
    label: 'Analytics',
    description: 'Open rates, clicks, and deliverability trends.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/email/analytics',
  },
  'email.area.excluded': {
    module: 'email',
    label: 'Excluded',
    description: 'Per-campaign exclusions and global bounce suppressions.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/email/excluded',
  },
  'email.area.configuration': {
    module: 'email',
    label: 'Email Configuration',
    description: 'Configure campaign types, brands, and regions.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/email/settings',
  },
  'email.area.mailboxes': {
    module: 'email',
    label: 'Mailboxes',
    description: 'Configure sending accounts for campaigns.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/email/mailboxes',
  },
  'email.deliverability': {
    module: 'email',
    label: 'Mailbox deliverability',
    description: 'Enable deliverability monitoring per mailbox.',
    kind: 'capability',
    defaultEnabled: false,
  },

  // CRM areas
  'crm.area.prospects': {
    module: 'crm',
    label: 'Prospects',
    description: 'Manage leads, track pipeline fields, and log engagements.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/crm/prospectus',
  },
  'crm.area.pipeline': {
    module: 'crm',
    label: 'Pipeline',
    description: 'Track deals through your sales pipeline stages.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/crm/pipeline',
  },
  'crm.area.followups': {
    module: 'crm',
    label: 'Followups',
    description: 'Schedule and monitor follow-up tasks with prospects.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/crm/followups',
  },
  'crm.area.meetings': {
    module: 'crm',
    label: 'Meetings',
    description: 'View and manage scheduled meetings with contacts.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/crm/meetings',
  },
  'crm.area.companies': {
    module: 'crm',
    label: 'Companies',
    description: 'Browse and manage company records in your CRM.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/crm/companies',
  },
  'crm.area.configuration': {
    module: 'crm',
    label: 'CRM Configuration',
    description: 'Manage company categories, locations, and BANT qualification.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/crm/configuration',
  },

  // Website areas
  'website.area.overview': {
    module: 'website',
    label: 'Overview',
    description: 'High-level website health and performance summary.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/overview',
  },
  'website.area.traffic': {
    module: 'website',
    label: 'Traffic',
    description: 'View visitor trends and traffic sources.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/traffic',
  },
  'website.area.technical': {
    module: 'website',
    label: 'Technical',
    description: 'Monitor technical SEO, crawlability, and site infrastructure.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/technical',
  },
  'website.area.on-page': {
    module: 'website',
    label: 'On-page',
    description: 'Audit on-page SEO elements, content, and metadata.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/on-page',
  },
  'website.area.conversion-tracking': {
    module: 'website',
    label: 'Conversion tracking',
    description: 'Track goals, events, and conversion performance.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/conversion-tracking',
  },
  'website.area.roadmap-keywords': {
    module: 'website',
    label: 'Roadmap keywords',
    description: 'Plan and prioritize keyword targets over time.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/roadmap-keywords',
  },
  'website.area.ai-visibility': {
    module: 'website',
    label: 'AI visibility',
    description: 'Monitor how your site appears in AI search and assistants.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/ai-visibility',
  },
  'website.area.blogs': {
    module: 'website',
    label: 'Blogs',
    description: 'Manage blog content and publishing performance.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/blogs',
  },
  'website.area.configuration': {
    module: 'website',
    label: 'Website Config',
    description: 'Configure website settings and integrations.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/website/configuration',
  },

  // Settings areas
  'settings.area.appearance': {
    module: 'settings',
    label: 'Appearance',
    description: 'Choose how Markos looks on your device.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/appearance',
  },
  'settings.area.account': {
    module: 'settings',
    label: 'Account',
    description: 'Your signed-in workspace identity.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/account',
  },
  'settings.area.team': {
    module: 'settings',
    label: 'Team',
    description: 'Invite and manage workspace members.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/team',
  },
  'settings.area.forms': {
    module: 'settings',
    label: 'Forms',
    description: 'Extend platform forms with custom fields.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/forms',
  },
  'settings.area.limits': {
    module: 'settings',
    label: 'Module limits',
    description: 'Configure usage limits for enabled workspace modules.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/limits',
  },
  'settings.area.rbac': {
    module: 'settings',
    label: 'RBAC',
    description: 'Manage roles and permissions for workspace access.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/rbac',
  },
  'settings.area.audit-logs': {
    module: 'settings',
    label: 'Audit logs',
    description: 'Review workspace activity with action messages.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/audit-logs',
  },
  'settings.area.abac': {
    module: 'settings',
    label: 'ABAC Policies',
    description: 'Define attribute-based policies and assign them to users.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/abac',
  },
  'settings.area.abac-assign': {
    module: 'settings',
    label: 'Assign policies',
    description: 'Bulk assign ABAC policies to team members.',
    kind: 'area',
    defaultEnabled: true,
    navHref: '/settings/abac/assign',
  },
} as const satisfies Record<string, OrgFeatureDefinition>;

export type OrgFeatureKey = keyof typeof ORG_FEATURE_DEFINITIONS;

export const ORG_FEATURE_KEYS = Object.keys(
  ORG_FEATURE_DEFINITIONS,
) as OrgFeatureKey[];

export type OrgFeaturesMap = Partial<Record<OrgFeatureKey, boolean>>;

export interface OrgEntitlementsSnapshot {
  organizationId: string;
  enabledModules: OrgModule[];
  platformCaps: OrgLimitsMap;
  orgLimits: OrgLimitsMap;
  platformFeatures: Record<OrgFeatureKey, boolean>;
  limits: Record<OrgLimitKey, OrgLimitUsage>;
}

export interface OrgLimitDefinition {
  key: OrgLimitKey;
  module: OrgModule;
  label: string;
}

export const ORG_LIMIT_DEFINITIONS: OrgLimitDefinition[] = [
  { key: 'email.mailboxes', module: 'email', label: 'Mailboxes' },
  { key: 'email.campaigns', module: 'email', label: 'Campaigns' },
  { key: 'crm.prospects', module: 'crm', label: 'Prospects' },
  { key: 'crm.companies', module: 'crm', label: 'Companies' },
  { key: 'website.projects', module: 'website', label: 'Projects' },
  { key: 'settings.members', module: 'settings', label: 'Team members' },
];

export const ORG_MODULE_LABELS: Record<OrgModule, string> = {
  email: 'Email',
  crm: 'CRM',
  website: 'Website',
  settings: 'Settings',
};

export interface UpdatePlatformEntitlementsInput {
  enabledModules?: OrgModule[];
  platformCaps?: OrgLimitsMap;
  platformFeatures?: OrgFeaturesMap;
}

export interface UpdateOrgLimitsInput {
  orgLimits: OrgLimitsMap;
}

export interface OrgLimitReachedErrorBody {
  code: 'ORG_LIMIT_REACHED';
  limitKey: OrgLimitKey;
  effectiveLimit: number;
  currentUsage: number;
  message: string;
}

export function isOrgLimitReachedBody(
  value: unknown,
): value is OrgLimitReachedErrorBody {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const body = value as OrgLimitReachedErrorBody;
  return body.code === 'ORG_LIMIT_REACHED' && typeof body.limitKey === 'string';
}

export function getLimitsForModule(
  module: OrgModule,
): OrgLimitDefinition[] {
  return ORG_LIMIT_DEFINITIONS.filter((definition) => definition.module === module);
}

function normalizeFeaturePath(path: string): string {
  return path.replace(/\/+$/, '') || '/';
}

export function getAreasForModule(module: OrgModule): OrgFeatureKey[] {
  return ORG_FEATURE_KEYS.filter(
    (key) =>
      ORG_FEATURE_DEFINITIONS[key].module === module &&
      ORG_FEATURE_DEFINITIONS[key].kind === 'area',
  );
}

export function getCapabilitiesForModule(module: OrgModule): OrgFeatureKey[] {
  return ORG_FEATURE_KEYS.filter(
    (key) =>
      ORG_FEATURE_DEFINITIONS[key].module === module &&
      ORG_FEATURE_DEFINITIONS[key].kind === 'capability',
  );
}

export function getFeatureForNavHref(href: string): OrgFeatureKey | undefined {
  const normalized = href.replace(/\/+$/, '') || '/';

  const pathAliases: Array<{ prefix: string; featureKey: OrgFeatureKey }> = [
    { prefix: '/email/campaigns', featureKey: 'email.area.campaigns' },
    { prefix: '/email/inbox', featureKey: 'email.area.inbox' },
    { prefix: '/email/lists', featureKey: 'email.area.lists' },
    { prefix: '/email/analytics', featureKey: 'email.area.analytics' },
    { prefix: '/email/excluded', featureKey: 'email.area.excluded' },
    { prefix: '/email/settings', featureKey: 'email.area.configuration' },
    { prefix: '/email/mailboxes', featureKey: 'email.area.mailboxes' },
    { prefix: '/crm/prospectus', featureKey: 'crm.area.prospects' },
    { prefix: '/crm/prospects', featureKey: 'crm.area.prospects' },
    { prefix: '/crm/pipeline', featureKey: 'crm.area.pipeline' },
    { prefix: '/crm/followups', featureKey: 'crm.area.followups' },
    { prefix: '/crm/meetings', featureKey: 'crm.area.meetings' },
    { prefix: '/crm/companies', featureKey: 'crm.area.companies' },
    { prefix: '/crm/configuration', featureKey: 'crm.area.configuration' },
    { prefix: '/crm/settings', featureKey: 'crm.area.configuration' },
    { prefix: '/website/overview', featureKey: 'website.area.overview' },
    { prefix: '/website/traffic', featureKey: 'website.area.traffic' },
    { prefix: '/website/technical', featureKey: 'website.area.technical' },
    { prefix: '/website/on-page', featureKey: 'website.area.on-page' },
    {
      prefix: '/website/conversion-tracking',
      featureKey: 'website.area.conversion-tracking',
    },
    {
      prefix: '/website/roadmap-keywords',
      featureKey: 'website.area.roadmap-keywords',
    },
    { prefix: '/website/ai-visibility', featureKey: 'website.area.ai-visibility' },
    { prefix: '/website/blogs', featureKey: 'website.area.blogs' },
    { prefix: '/website/configuration', featureKey: 'website.area.configuration' },
    { prefix: '/settings/appearance', featureKey: 'settings.area.appearance' },
    { prefix: '/settings/account', featureKey: 'settings.area.account' },
    { prefix: '/settings/team', featureKey: 'settings.area.team' },
    { prefix: '/settings/forms', featureKey: 'settings.area.forms' },
    { prefix: '/settings/limits', featureKey: 'settings.area.limits' },
    { prefix: '/settings/rbac', featureKey: 'settings.area.rbac' },
    { prefix: '/settings/audit-logs', featureKey: 'settings.area.audit-logs' },
    { prefix: '/settings/abac/assign', featureKey: 'settings.area.abac-assign' },
    { prefix: '/settings/abac', featureKey: 'settings.area.abac' },
  ];

  for (const alias of pathAliases.sort(
    (left, right) => right.prefix.length - left.prefix.length,
  )) {
    if (
      normalized === alias.prefix ||
      normalized.startsWith(`${alias.prefix}/`)
    ) {
      return alias.featureKey;
    }
  }

  for (const key of ORG_FEATURE_KEYS) {
    const definition = ORG_FEATURE_DEFINITIONS[key];
    if (definition.kind !== 'area') {
      continue;
    }

    const navHref = normalizeFeaturePath(definition.navHref);

    if (normalized === navHref || normalized.startsWith(`${navHref}/`)) {
      return key;
    }
  }

  return undefined;
}

export function countEnabledAreas(
  platformFeatures: Record<OrgFeatureKey, boolean>,
  enabledModules: OrgModule[],
): { total: number; enabled: number } {
  let total = 0;
  let enabled = 0;

  for (const orgModule of enabledModules) {
    for (const key of getAreasForModule(orgModule)) {
      total += 1;
      if (platformFeatures[key]) {
        enabled += 1;
      }
    }
  }

  return { total, enabled };
}
