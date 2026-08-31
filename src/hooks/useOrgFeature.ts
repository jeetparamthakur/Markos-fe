'use client';

import { useSession } from '@/hooks/useAuth';
import type { OrgFeatureKey, OrgModule } from '@/lib/org-entitlements/types';
import { isOrgModuleEnabled } from '@/lib/workspace-navigation';

export function useOrgFeature(featureKey: OrgFeatureKey): boolean {
  const { data: session } = useSession();
  const enabledFeatures = session?.organization?.enabledFeatures;

  if (!enabledFeatures) {
    return false;
  }

  return Boolean(enabledFeatures[featureKey]);
}

export function useOrgModuleEnabled(module: OrgModule): boolean {
  const { data: session } = useSession();
  return isOrgModuleEnabled(module, session?.organization?.enabledModules);
}
