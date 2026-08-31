import {
  ORG_LIMIT_DEFINITIONS,
  ORG_MODULES,
  type OrgEntitlementsSnapshot,
  type OrgModule,
} from '@/lib/org-entitlements/types';
import { ORG_MODULE_UI, limitUsagePercent } from '@/lib/org-entitlements/module-ui';
import type { TenantDetailResponse } from '@/lib/api/platform';

const MODULE_CHART_COLORS: Record<OrgModule, string> = {
  email: '#0EA5E9',
  crm: '#8B5CF6',
  website: '#10B981',
  settings: '#F59E0B',
};

export interface TenantDashboardStat {
  key: string;
  label: string;
  value: string;
  detail: string;
  tone: 'default' | 'success' | 'warning' | 'primary';
}

export interface TenantModuleAdoptionPoint {
  label: string;
  value: number;
  module: OrgModule;
  enabled: boolean;
  color: string;
}

export interface TenantResourceUsagePoint {
  label: string;
  used: number;
  effective: number | null;
  module: OrgModule;
  color: string;
}

export interface TenantCapacityPoint {
  label: string;
  percent: number;
  used: number;
  effective: number;
  module: OrgModule;
  color: string;
  isNearLimit: boolean;
}

export interface TenantModuleSummary {
  module: OrgModule;
  label: string;
  enabled: boolean;
  totalUsed: number;
  avgUsagePercent: number | null;
  limitCount: number;
}

export interface TenantDashboardData {
  stats: TenantDashboardStat[];
  moduleAdoption: TenantModuleAdoptionPoint[];
  resourceUsage: TenantResourceUsagePoint[];
  capacityUsage: TenantCapacityPoint[];
  moduleSummaries: TenantModuleSummary[];
}

function daysSince(dateIso: string): number {
  const created = new Date(dateIso).getTime();
  const now = Date.now();
  return Math.max(0, Math.floor((now - created) / (1000 * 60 * 60 * 24)));
}

function formatDaysLabel(days: number): string {
  if (days === 0) {
    return 'Created today';
  }

  if (days === 1) {
    return '1 day on platform';
  }

  return `${days.toLocaleString()} days on platform`;
}

export function buildTenantDashboardData(
  tenant: TenantDetailResponse,
  snapshot: OrgEntitlementsSnapshot,
): TenantDashboardData {
  const enabledModuleCount = snapshot.enabledModules.length;
  const totalResourcesUsed = ORG_LIMIT_DEFINITIONS.reduce(
    (sum, definition) => sum + (snapshot.limits[definition.key]?.used ?? 0),
    0,
  );

  const capacityUsage: TenantCapacityPoint[] = ORG_LIMIT_DEFINITIONS.flatMap(
    (definition) => {
      const usage = snapshot.limits[definition.key];
      if (usage.effective == null || usage.effective <= 0) {
        return [];
      }

      const percent = limitUsagePercent(usage.used, usage.effective);
      const isNearLimit = usage.used / usage.effective >= 0.85;

      return [
        {
          label: definition.label,
          percent,
          used: usage.used,
          effective: usage.effective,
          module: definition.module,
          color: MODULE_CHART_COLORS[definition.module],
          isNearLimit,
        },
      ];
    },
  );

  const nearCapacityCount = capacityUsage.filter((point) => point.isNearLimit).length;

  const stats: TenantDashboardStat[] = [
    {
      key: 'members',
      label: 'Team members',
      value: tenant.memberCount.toLocaleString(),
      detail: 'Active seats in this workspace',
      tone: 'primary',
    },
    {
      key: 'modules',
      label: 'Modules enabled',
      value: `${enabledModuleCount}/${ORG_MODULES.length}`,
      detail:
        enabledModuleCount === ORG_MODULES.length
          ? 'Full platform access'
          : `${ORG_MODULES.length - enabledModuleCount} module${ORG_MODULES.length - enabledModuleCount === 1 ? '' : 's'} off`,
      tone: enabledModuleCount === ORG_MODULES.length ? 'success' : 'default',
    },
    {
      key: 'resources',
      label: 'Resources in use',
      value: totalResourcesUsed.toLocaleString(),
      detail: 'Mailboxes, campaigns, records, and projects',
      tone: 'default',
    },
    {
      key: 'capacity',
      label: 'Near capacity',
      value: nearCapacityCount.toLocaleString(),
      detail:
        nearCapacityCount === 0
          ? 'All limits healthy'
          : `${nearCapacityCount} limit${nearCapacityCount === 1 ? '' : 's'} above 85%`,
      tone: nearCapacityCount > 0 ? 'warning' : 'success',
    },
  ];

  const moduleAdoption: TenantModuleAdoptionPoint[] = ORG_MODULES.map((module) => ({
    label: ORG_MODULE_UI[module].label,
    value: 1,
    module,
    enabled: snapshot.enabledModules.includes(module),
    color: MODULE_CHART_COLORS[module],
  }));

  const resourceUsage: TenantResourceUsagePoint[] = ORG_LIMIT_DEFINITIONS.map(
    (definition) => ({
      label: definition.label,
      used: snapshot.limits[definition.key]?.used ?? 0,
      effective: snapshot.limits[definition.key]?.effective ?? null,
      module: definition.module,
      color: MODULE_CHART_COLORS[definition.module],
    }),
  );

  const moduleSummaries: TenantModuleSummary[] = ORG_MODULES.map((module) => {
    const limits = ORG_LIMIT_DEFINITIONS.filter(
      (definition) => definition.module === module,
    );
    const enabled = snapshot.enabledModules.includes(module);
    const percents = limits
      .map((definition) => {
        const usage = snapshot.limits[definition.key];
        if (usage.effective == null || usage.effective <= 0) {
          return null;
        }

        return limitUsagePercent(usage.used, usage.effective);
      })
      .filter((value): value is number => value != null);

    const avgUsagePercent =
      percents.length > 0
        ? Math.round(percents.reduce((sum, value) => sum + value, 0) / percents.length)
        : null;

    const totalUsed = limits.reduce(
      (sum, definition) => sum + (snapshot.limits[definition.key]?.used ?? 0),
      0,
    );

    return {
      module,
      label: ORG_MODULE_UI[module].label,
      enabled,
      totalUsed,
      avgUsagePercent,
      limitCount: limits.length,
    };
  });

  return {
    stats,
    moduleAdoption,
    resourceUsage,
    capacityUsage,
    moduleSummaries,
  };
}

export function getTenantDashboardMeta(tenant: TenantDetailResponse) {
  const daysActive = daysSince(tenant.createdAt);

  return {
    daysActive,
    daysLabel: formatDaysLabel(daysActive),
  };
}
