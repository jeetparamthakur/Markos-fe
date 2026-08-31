import type { SvgIconComponent } from '@mui/icons-material';
import { crmTabs } from '@/lib/crm/navigation';
import { emailTabs } from '@/lib/email/navigation';
import { settingsNavItems } from '@/lib/settings-navigation';
import { websiteTabs } from '@/lib/website/navigation';
import {
  getFeatureForNavHref,
  ORG_FEATURE_DEFINITIONS,
  type OrgFeatureKey,
  type OrgModule,
} from '@/lib/org-entitlements/types';

const AREA_ICONS = new Map<OrgFeatureKey, SvgIconComponent>();

for (const tab of emailTabs) {
  const featureKey = getFeatureForNavHref(tab.href);
  if (featureKey) {
    AREA_ICONS.set(featureKey, tab.icon);
  }
}

for (const tab of crmTabs) {
  const featureKey = getFeatureForNavHref(tab.href);
  if (featureKey) {
    AREA_ICONS.set(featureKey, tab.icon);
  }
}

for (const tab of websiteTabs) {
  const featureKey = getFeatureForNavHref(tab.href);
  if (featureKey) {
    AREA_ICONS.set(featureKey, tab.icon);
  }
}

for (const item of settingsNavItems) {
  if (item.featureKey) {
    AREA_ICONS.set(item.featureKey, item.icon);
  }
}

export function getFeatureIcon(featureKey: OrgFeatureKey): SvgIconComponent | undefined {
  return AREA_ICONS.get(featureKey);
}

export function getFeatureDefinition(featureKey: OrgFeatureKey) {
  return ORG_FEATURE_DEFINITIONS[featureKey];
}

export function countModuleAreas(
  module: OrgModule,
  platformFeatures: Record<OrgFeatureKey, boolean>,
): { enabled: number; total: number } {
  const areaKeys = Object.keys(ORG_FEATURE_DEFINITIONS).filter(
    (key) =>
      ORG_FEATURE_DEFINITIONS[key as OrgFeatureKey].module === module &&
      ORG_FEATURE_DEFINITIONS[key as OrgFeatureKey].kind === 'area',
  ) as OrgFeatureKey[];

  const enabled = areaKeys.filter((key) => platformFeatures[key]).length;

  return { enabled, total: areaKeys.length };
}
